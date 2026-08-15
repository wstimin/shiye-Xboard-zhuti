(function () {
  window.ExposeConfig = window.ExposeConfig || {}

  window.AuroraCardPurchaseUrl = window.AuroraCardPurchaseUrl || (window.EnvConfig && window.EnvConfig.cardPurchaseUrl) || ''
  window.AuroraCardRedeemApi = window.AuroraCardRedeemApi || '/api/v1/user/gift-card/redeem'
})()
