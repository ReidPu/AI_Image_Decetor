# AI_Image_Decetor
本项目用于检测图片是否为AI生成

这是一个基于深度学习的端到端 Web 应用，专门用于识别图片是否由生成式 AI 创作。

## 项目特性
- 完全离线运行，无需联网
- UI设计：
  - 简洁大方
  - 具有交互粒子特效（粒子随鼠标位置的变化而改变飞行轨迹，按住鼠标左键，粒子向鼠标位置聚集）
  - 扫描动画，提供直观的视觉反馈
- 隐私保护，全程离线，本地处理
- 快速响应：
  - 支持点击上传
  - 拖拽上传
  - 剪贴板直接粘贴（Ctrl+V）
- 高精度检测：基于 CvT-13 (Convolutional Vision Transformer) 微调模型，针对 AI 生成图像的伪影进行深度分析。

## 环境配置

### 方案 A：使用 Conda (推荐)
如果你安装了 Anaconda 或 Miniconda，可以直接通过配置文件创建环境：
```bash
conda env create -f environment.yml
conda activate AI_Decetor
```
### 方案 B：使用 Pip (非 Conda 用户)
如果你使用原生 Python 环境，请先确保已安装 Python 3.10+，然后执行：
```bash
# 1. 建议先根据你的硬件安装对应的 PyTorch (详情参考 pytorch.org)
# 2. 安装其他依赖
pip install flask flask-cors pillow numpy transformers tqdm
```
或者，你可以尝试通过以下指令直接从配置文件中安装（Windows PowerShell）：
```powershell
(Get-Content envrionment.yml) -match '^\s+-\s' -replace '^\s+-\s','' | pip install -r /dev/stdin
```
> **注意**：由于项目包含深度学习模型，建议在拥有 NVIDIA 显卡的设备上运行，并安装对应的 CUDA 版本以获得最佳性能。

## 权重文件：
由于权重文件过大，无法放入仓库中，请点击下方链接下载权重文件：

- [Google Drive](https://drive.google.com/file/d/1O4WCuYnk7Sk3tJ3X-FF_6fp040rgu3x1/view?usp=drive_link)
- [BaiDu 网盘（提取码：0508）](https://pan.baidu.com/s/1dBWsjDfly0pfSHosomOQ_w?pwd=0508)

权重文件下载后，放入 models 文件夹中。
*注意：`cvt13_base` 文件夹包含模型的架构配置，请务必保留，不要修改其内容。*

## 📝 使用说明
1. 启动应用：
   - 运行 server.py 文件
   - 启动后，访问浏览器：http://127.0.0.1:5000
2. 上传图片：点击中心区域选择图片，或直接将图片拖入浏览器窗口。
3. 启动检测：点击“启动检测引擎”按钮。
4. 查看结果：
    - 模型置信度：显示模型对判断结果的确信程度。
    - 概率分布：直观展示“真实图片”与“AI生成”的概率比例。