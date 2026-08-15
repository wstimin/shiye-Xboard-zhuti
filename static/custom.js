(function () {
  var logoUrl = 'https://img.shiyeo.art/f021a6ea554c78bdc53622118710375e-removebg-preview.png'
  var cardPurchaseUrl = window.AuroraCardPurchaseUrl || (window.EnvConfig && window.EnvConfig.cardPurchaseUrl) || ''
  var cardRedeemApi = window.AuroraCardRedeemApi || '/api/v1/user/gift-card/redeem'
  var enhancementScheduled = false

  function replaceThemeImages() {
    if (window.EnvConfig) {
      window.EnvConfig.appLogo = logoUrl
    }

    document.querySelectorAll('img').forEach(function (img) {
      var src = img.getAttribute('src') || ''
      var className = img.className || ''
      var parentClass = img.parentElement ? img.parentElement.className || '' : ''

      if (
        src.indexOf('rocket2.a37fff7d.svg') !== -1 ||
        src.indexOf('favicon.svg') !== -1 ||
        className.indexOf('logo') !== -1 ||
        parentClass.indexOf('logo') !== -1 ||
        parentClass.indexOf('menu-logo') !== -1
      ) {
        img.src = logoUrl
        img.style.objectFit = 'contain'
      }
    })
  }

  function createMenuLink(title, iconName, onClick) {
    var li = document.createElement('li')
    var link = document.createElement('span')
    var icon = document.createElement('span')
    var iconInner = document.createElement('i')
    var text = document.createElement('span')

    link.className = 'link aurora-card-menu-link'
    link.setAttribute('role', 'button')
    link.setAttribute('tabindex', '0')
    link.setAttribute('title', title)

    icon.className = 'svg-icon'
    iconInner.className = 'ph-' + iconName + ' ph-duotone'
    icon.appendChild(iconInner)

    text.className = 'tit'
    text.textContent = title

    link.appendChild(icon)
    link.appendChild(text)
    li.appendChild(link)

    link.addEventListener('click', function (event) {
      event.preventDefault()
      event.stopPropagation()
      onClick()
    })

    link.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onClick()
      }
    })

    return li
  }

  function ensureCardMenuButtons() {
    var menuGroups = document.querySelector('.layout-container .layout-menu .menu-groups')

    if (!menuGroups || menuGroups.querySelector('.aurora-card-menu-group')) {
      return
    }

    var group = document.createElement('div')
    var title = document.createElement('div')
    var links = document.createElement('ul')

    group.className = 'menu-group aurora-card-menu-group'
    title.className = 'g-title'
    title.textContent = '\u5361\u5bc6'
    links.className = 'g-links'

    if (cardPurchaseUrl) {
      links.appendChild(createMenuLink('\u8d2d\u4e70\u5361\u5bc6', 'credit-card', function () {
        window.open(cardPurchaseUrl, '_blank', 'noopener,noreferrer')
      }))
    }

    links.appendChild(createMenuLink('\u5151\u6362\u5361\u5bc6', 'ticket', function () {
      openCardRedeemModal()
    }))

    group.appendChild(title)
    group.appendChild(links)
    menuGroups.appendChild(group)
  }

  function getAuthToken() {
    var raw = localStorage.getItem('XBOARD_ACCESS_TOKEN') || localStorage.getItem('__AURORA__authorization') || ''

    if (!raw) {
      return ''
    }

    try {
      var parsed = JSON.parse(raw)
      return parsed && parsed.value ? parsed.value : raw
    } catch (e) {
      return raw
    }
  }

  function resolveApiUrl(apiPath) {
    var serverUrl = window.EnvConfig && window.EnvConfig.serverUrl ? window.EnvConfig.serverUrl : ''

    if (/^(https?:)?\/\//.test(apiPath)) {
      return apiPath
    }

    if (!serverUrl) {
      return apiPath
    }

    return serverUrl.replace(/\/$/, '') + '/' + apiPath.replace(/^\//, '')
  }

  function setRedeemMessage(type, text) {
    var message = document.querySelector('#aurora-card-redeem-modal .aurora-card-message')

    if (!message) {
      return
    }

    message.className = 'aurora-card-message is-' + type
    message.textContent = text || ''
  }

  function setRedeemLoading(isLoading) {
    var modal = document.getElementById('aurora-card-redeem-modal')
    var submit = modal ? modal.querySelector('[data-card-submit]') : null
    var input = modal ? modal.querySelector('[name="cardCode"]') : null

    if (submit) {
      submit.disabled = isLoading
      submit.textContent = isLoading ? '\u5151\u6362\u4e2d...' : '\u786e\u8ba4\u5151\u6362'
    }

    if (input) {
      input.disabled = isLoading
    }
  }

  function parseRedeemError(response, payload) {
    if (response.status === 404 || response.status === 405) {
      return '\u5f53\u524d\u540e\u7aef\u672a\u5f00\u542f\u5361\u5bc6\u5151\u6362\u63a5\u53e3\uff0c\u8bf7\u5148\u5b9e\u73b0 POST ' + resolveApiUrl(cardRedeemApi)
    }

    if (payload && payload.message) {
      return payload.message
    }

    return '\u5151\u6362\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u5361\u5bc6\u540e\u91cd\u8bd5'
  }

  function ensureCardRedeemModal() {
    if (document.getElementById('aurora-card-redeem-modal')) {
      return
    }

    var modal = document.createElement('div')
    modal.id = 'aurora-card-redeem-modal'
    modal.className = 'aurora-card-modal'
    modal.setAttribute('aria-hidden', 'true')
    modal.innerHTML = [
      '<div class="aurora-card-backdrop" data-card-close></div>',
      '<div class="aurora-card-dialog" role="dialog" aria-modal="true" aria-labelledby="aurora-card-title">',
      '  <button class="aurora-card-close" type="button" data-card-close aria-label="\u5173\u95ed">&times;</button>',
      '  <div class="aurora-card-head">',
      '    <span class="svg-icon"><i class="ph-ticket ph-duotone"></i></span>',
      '    <div>',
      '      <h2 id="aurora-card-title">\u5151\u6362\u5361\u5bc6</h2>',
      '      <p>\u8f93\u5165\u8d2d\u4e70\u5230\u7684\u5361\u5bc6\uff0c\u5151\u6362\u4e3a\u8d26\u6237\u4f59\u989d\u540e\u5373\u53ef\u8d2d\u4e70\u5957\u9910\u3002</p>',
      '    </div>',
      '  </div>',
      '  <form class="aurora-card-form">',
      '    <label for="aurora-card-code">\u5361\u5bc6</label>',
      '    <input id="aurora-card-code" name="cardCode" type="text" autocomplete="off" placeholder="\u8bf7\u8f93\u5165\u5361\u5bc6" />',
      '    <div class="aurora-card-message" aria-live="polite"></div>',
      '    <div class="aurora-card-actions">',
      '      <button class="aurora-card-btn is-secondary" type="button" data-card-close>\u53d6\u6d88</button>',
      '      <button class="aurora-card-btn is-primary" type="submit" data-card-submit>\u786e\u8ba4\u5151\u6362</button>',
      '    </div>',
      '  </form>',
      '</div>'
    ].join('')

    modal.querySelectorAll('[data-card-close]').forEach(function (button) {
      button.addEventListener('click', closeCardRedeemModal)
    })

    modal.querySelector('.aurora-card-form').addEventListener('submit', submitCardRedeem)
    document.body.appendChild(modal)
  }

  function openCardRedeemModal() {
    ensureCardRedeemModal()

    var modal = document.getElementById('aurora-card-redeem-modal')
    var input = modal.querySelector('[name="cardCode"]')

    modal.classList.add('is-open')
    modal.setAttribute('aria-hidden', 'false')
    setRedeemMessage('', '')
    setRedeemLoading(false)

    window.setTimeout(function () {
      input.focus()
    }, 30)
  }

  function closeCardRedeemModal() {
    var modal = document.getElementById('aurora-card-redeem-modal')

    if (!modal) {
      return
    }

    modal.classList.remove('is-open')
    modal.setAttribute('aria-hidden', 'true')
  }

  function runEnhancements() {
    enhancementScheduled = false
    replaceThemeImages()
    ensureCardMenuButtons()
  }

  function scheduleEnhancements() {
    if (enhancementScheduled) {
      return
    }

    enhancementScheduled = true

    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(runEnhancements)
      return
    }

    window.setTimeout(runEnhancements, 16)
  }

  function submitCardRedeem(event) {
    event.preventDefault()

    var form = event.currentTarget
    var input = form.querySelector('[name="cardCode"]')
    var code = input.value.replace(/^\s+|\s+$/g, '')

    if (!code) {
      setRedeemMessage('error', '\u8bf7\u8f93\u5165\u5361\u5bc6')
      input.focus()
      return
    }

    var token = getAuthToken()
    var headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }

    if (token) {
      headers['XBOARD_ACCESS_TOKEN'] = token
      headers.authorization = token
    }

    setRedeemLoading(true)
    setRedeemMessage('', '')

    fetch(resolveApiUrl(cardRedeemApi), {
      method: 'POST',
      credentials: 'same-origin',
      headers: headers,
      body: JSON.stringify({
        code: code,
        card: code,
        card_code: code,
        gift_card: code,
        gift_card_code: code
      })
    }).then(function (response) {
      return response.text().then(function (text) {
        var payload = {}

        try {
          payload = text ? JSON.parse(text) : {}
        } catch (e) {
          payload = { message: text }
        }

        if (!response.ok) {
          throw new Error(parseRedeemError(response, payload))
        }

        if (payload && (payload.data === false || payload.success === false)) {
          throw new Error(payload.message || '\u5151\u6362\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u5361\u5bc6\u540e\u91cd\u8bd5')
        }

        return payload
      })
    }).then(function (payload) {
      var successText = payload && payload.message ? payload.message : '\u5151\u6362\u6210\u529f\uff0c\u4f59\u989d\u5373\u5c06\u5237\u65b0'
      setRedeemMessage('success', successText)

      window.setTimeout(function () {
        window.location.reload()
      }, 1200)
    }).catch(function (error) {
      setRedeemMessage('error', error && error.message ? error.message : '\u5151\u6362\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5')
    }).finally(function () {
      setRedeemLoading(false)
    })
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeCardRedeemModal()
    }
  })

  runEnhancements()
  window.addEventListener('load', scheduleEnhancements)
  new MutationObserver(scheduleEnhancements).observe(document.documentElement, {
    childList: true,
    subtree: true
  })
})()
