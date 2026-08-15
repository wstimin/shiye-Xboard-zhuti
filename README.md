# shiye Xboard 主题

修改后的 Xboard shiye 主题，已经包含编译后的静态资源，可以直接安装，不需要执行 npm 编译。

## 功能

- 从 Xboard 后台读取卡密购买地址
- 侧边栏显示“购买卡密”和“兑换卡密”
- 未填写购买地址时隐藏“购买卡密”入口
- 通过 `/api/v1/user/gift-card/redeem` 兑换卡密
- 保留主题原有亮色、暗色和背景资源

## 安装

可将仓库根目录中的以下内容作为完整主题上传：

- `config.json`
- `dashboard.blade.php`
- `expose.js`
- `favicon.svg`
- `static/`

也可以打开仓库的 **Actions** 页面，进入最新的 `Build theme package`，在 **Artifacts** 下载 `shiye-theme-linux`。

生成的 `shiye-theme-linux.zip` 没有额外的顶层文件夹，打开后直接是主题文件，可用于 Xboard 后台上传安装。