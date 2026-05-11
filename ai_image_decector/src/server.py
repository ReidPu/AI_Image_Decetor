# server.py — Flask 后端 API 服务器

import sys
import os
import io
import glob

# 确保能找到同目录的其他模块 (model.py, custom_dataset.py)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from PIL import Image
import torch

from model import get_model
from custom_dataset import get_transform

app = Flask(__name__)
CORS(app)

# 全局模型对象，启动时加载一次
_device = None
_model = None
_transform = None


def load_model_on_startup():
    """在服务器启动时加载模型，避免每次请求都加载。"""
    global _device, _model, _transform

    _device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[Server] 使用设备: {_device}")

    _model = get_model(_device)

    _src_dir = os.path.dirname(os.path.abspath(__file__))
    weights_folder = os.path.join(_src_dir, "..", "models")
    list_of_files = glob.glob(os.path.join(weights_folder, "model_epoch_*.pth"))

    if not list_of_files:
        raise FileNotFoundError(f"[Server] 在 {weights_folder} 中找不到权重文件！")

    latest_file = max(list_of_files, key=os.path.getctime)
    print(f"[Server] 正在加载权重: {latest_file}")

    checkpoint = torch.load(latest_file, map_location=_device)
    _model.load_state_dict(checkpoint["model_state_dict"])
    _model.eval()

    _transform = get_transform()
    print("[Server] 模型加载完毕，服务器就绪！")


@app.route("/")
def index():
    """托管前端页面。"""
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health():
    """健康检查接口，供前端确认后端状态。"""
    return jsonify({"status": "ok", "device": str(_device)})


@app.route("/api/detect", methods=["POST"])
def detect():
    """
    接收上传图片，返回 AI 检测结果。
    请求: multipart/form-data, 字段名 'image'
    响应: JSON { is_ai, label, confidence, real_prob, fake_prob }
    """
    if "image" not in request.files:
        return jsonify({"error": "请求中没有 image 字段"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "未选择文件"}), 400

    try:
        # 读取图片字节流，使用 PIL 打开
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # 预处理 & 推理
        transformed_image = _transform(image).unsqueeze(0).to(_device)

        with torch.no_grad():
            outputs = _model(transformed_image)
            _, predicted = outputs.logits.max(1)
            probabilities = torch.nn.functional.softmax(outputs.logits, dim=1)

        # label_map: 0 = real, 1 = fake (按 ImageFolder 字母顺序: A_real=0, B_fake=1)
        label_map = {0: "real", 1: "fake"}
        predicted_label = label_map[predicted.item()]
        probs = probabilities[0].cpu().tolist()

        return jsonify({
            "label": predicted_label,
            "is_ai": predicted_label == "fake",
            "confidence": round(probs[predicted.item()] * 100, 2),
            "real_prob": round(probs[0] * 100, 2),
            "fake_prob": round(probs[1] * 100, 2),
        })

    except Exception as e:
        return jsonify({"error": f"检测过程中发生错误: {str(e)}"}), 500


if __name__ == "__main__":
    load_model_on_startup()
    # debug=False 以避免模型被加载两次
    app.run(host="0.0.0.0", port=5000, debug=False)
