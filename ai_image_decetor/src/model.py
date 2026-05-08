# # model.py

# import torch
# import torch.nn as nn
# from transformers import CvtForImageClassification

# class CustomClassifier(nn.Module):
#     def __init__(self):
#         super(CustomClassifier, self).__init__()
#         self.fc1 = nn.Linear(384, 256)
#         self.mish1 = nn.Mish(inplace=False)
#         self.norm1 = nn.BatchNorm1d(256)
#         self.dropout1 = nn.Dropout(p=0.5)

#         self.fc2 = nn.Linear(256, 128)
#         self.mish2 = nn.Mish(inplace=False)
#         self.norm2 = nn.BatchNorm1d(128)
#         self.dropout2 = nn.Dropout(p=0.3)

#         self.fc_out = nn.Linear(128, 2)

#     def forward(self, x):
#         x = self.dropout1(self.norm1(self.mish1(self.fc1(x))))
#         x = self.dropout2(self.norm2(self.mish2(self.fc2(x))))
#         x = self.fc_out(x)
#         return x

# def get_model(device):
#     model = CvtForImageClassification.from_pretrained('microsoft/cvt-13')
#     model.to(device)
#     model.classifier = CustomClassifier().to(device)
#     return model
# model.py

import torch
import torch.nn as nn
import os
from transformers import CvtForImageClassification, CvtConfig


class CustomClassifier(nn.Module):
    def __init__(self):
        super(CustomClassifier, self).__init__()
        self.fc1 = nn.Linear(384, 256)
        self.mish1 = nn.Mish(inplace=False)
        self.norm1 = nn.BatchNorm1d(256)
        self.dropout1 = nn.Dropout(p=0.5)

        self.fc2 = nn.Linear(256, 128)
        self.mish2 = nn.Mish(inplace=False)
        self.norm2 = nn.BatchNorm1d(128)
        self.dropout2 = nn.Dropout(p=0.3)

        self.fc_out = nn.Linear(128, 2)

    def forward(self, x):
        x = self.dropout1(self.norm1(self.mish1(self.fc1(x))))
        x = self.dropout2(self.norm2(self.mish2(self.fc2(x))))
        x = self.fc_out(x)
        return x


def get_model(device):
    # 自动定位配置文件的绝对路径
    current_dir = os.path.dirname(os.path.abspath(__file__))
    config_path = os.path.join(current_dir, "..", "cvt13_base")

    print("正在从本地加载架构图纸...")
    # 离线加载配置，不发起任何网络请求！
    config = CvtConfig.from_pretrained(config_path)
    model = CvtForImageClassification(config)

    model.to(device)
    model.classifier = CustomClassifier().to(device)
    return model
