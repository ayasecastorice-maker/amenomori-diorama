# 雨ノ森 · 山麓雨夜

<p>
  <a href="https://ayasecastorice-maker.github.io/amenomori-diorama/"><img src="docs/images/overview.png" alt="雨ノ森第四版全景，左侧是便利店和雨后街道，右侧是沿山势而上的鸟居、石阶与神社" width="78%" align="middle"></a>
  &nbsp;<a href="https://ayasecastorice-maker.github.io/amenomori-diorama/"><strong>在线预览 ↗</strong></a>
</p>

一个可以旋转、缩放和近看的 Three.js 微缩场景。便利店的暖色灯管与售货机的冷光映在沥青水洼里。沿着斑马线转向山坡，可以近看鸟居后的湿石阶、苔缝和枝头的枫叶。[下载第四版完整 ZIP](https://github.com/ayasecastorice-maker/amenomori-diorama/releases/download/v4/amenomori-diorama-v4.zip)

## 本地运行

- **直接看成品**　下载 [单文件离线版](offline/雨ノ森.html)，用启用硬件加速的 Chrome 或 Edge 打开。脚本、样式和材质生成逻辑都在文件里，可断网使用。
- **修改源码**　下载或克隆仓库，用浏览器打开 [dist/index.html](dist/index.html)。页面直接加载同目录下的 JavaScript 和本地 Three.js 库。
- **通过本地服务器预览**　如果已安装 Python，在仓库根目录运行以下命令，再打开浏览器访问 `http://127.0.0.1:8000/`。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

修改源码后，在 `amenomori-diorama` 仓库根目录运行打包脚本，即可重新生成 `offline/雨ノ森.html`。

```sh
python tools/build_offline.py
```

## 如何观看

鼠标左键拖动可环绕，滚轮缩放，右键拖动可平移。双击模型表面可将其设为新的观察中心。触屏上用单指旋转，双指捏合缩放或拖动平移。画布获得焦点后，方向键可旋转，`+` 和 `-` 可缩放，`Home` 返回全景。

右上角的「特写」提供路面倒影、雨后井盖、售货机陈列、湿石阶和雨中枫叶五个机位。「落雨」控制雨线与涟漪，关闭后可以转动镜头，观察平静水面的倒影。通过本地服务器访问时，可以用 `/#road`、`/#steps` 或 `/#leaves` 直接打开对应视角。

## 技术路线

1. **构图与分区**　在约 30 × 19 个场景单位的底座上，沿前缘铺设道路，将便利店和装卸区放在左侧，右侧沿山势抬高参道与主殿。街道、送货车、商店、神社和林地各自独立建模，从背面也能环视。
2. **按近摄距离建模**　用截面旋转构造瓶肩、罐口和轮胎，用挤出与带孔轮廓制作井盖提孔、车轮钢圈和铝罐拉环。石阶前缘有磨损和崩角，屋顶的筒瓦、滴水与瓦当有各自的弧形截面。商品标签和店招在 Canvas 上绘制，再贴到对应几何表面。
3. **计算湿路倒影**　蓝灰环境光、商店面光源和石灯笼共同照亮场景。街面使用镜像相机渲染店面，再在沥青材质中按水膜覆盖、表面粗糙度和菲涅耳反射率混合倒影。雨滴扰动采样方向，粗糙的积水边缘会打散倒映的灯管，结果统一经过 ACES 色调映射。
4. **区分湿石与植被**　花岗岩用 1024 × 1024 的颜色、法线和粗糙度纹理表现石粒，凹处叠加水膜，立面沿重力方向留出雨痕。缝里的薄苔逐渐长成立体苔簇。枫叶的裂片可独立翘起，叶脉、叶柄和立体露珠在转动视角时各自受光。
5. **控制渲染成本**　重复的瓶罐、零件和路面纹样共享几何并实例化，静态植被按材质合批。相机停稳时复用街面镜像，静态主阴影也可复用。湿路反射缓冲区按画布尺寸分配，线性采样最高为画布的 1.2 倍，长边上限为 3072 像素。近距离观察时，通过深度纹理让焦点附近的叶片和石粒保持清晰。

第四版在浏览器内实测有 **1,738,202 个三角面、461 个可绘制网格**。面数按实例展开，统计范围为模型本身。各分区的面数和历次迭代记录见 [技术路线](技术路线.md)。

## 源码导航

| 入口 | 内容 |
| --- | --- |
| [街道](dist/street.js) · [送货车](dist/delivery.js) · [便利店](dist/store.js) | 路面和街边设施、车身和轮胎、商品与灯具 |
| [神社](dist/shrine.js) · [林地](dist/forest.js) | 山坡、石阶、建筑构件、岩石与植被 |
| [共享几何](dist/geometry.js) | 材质和基础几何复用、重复网格实例化 |
| [湿路材质](dist/wet-road.js) · [近摄景深](dist/lens.js) | 镜像采样、雨纹和基于深度的散焦 |
| [场景与交互](dist/viewer.js) | 组装模型、布光、控制相机和逐帧渲染 |

仓库随附 Three.js r160 及相关组件，第三方许可见 [THREE-LICENSE.txt](dist/vendor/THREE-LICENSE.txt)。

矩形面光源使用 Eric Heitz、Jonathan Dupuy、Stephen Hill 和 David Neubelt 的 LTC 查找表及其 2016 年 SIGGRAPH 论文 *Real-Time Polygonal-Light Shading with Linearly Transformed Cosines*。[论文与项目页](https://eheitzresearch.wordpress.com/415-2/) · [查找表许可证](dist/vendor/LTC-LICENSE.txt)
