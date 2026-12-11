# tcs34725-color-sensor

![TCS34725 color sensor / 颜色识别传感器](product.png)

TCS34725 颜色传感器 MakeCode 积木库，驱动移植自 DFRobot Arduino 库
[DFRobot_TCS](https://gitee.com/DFRobot/DFRobot_TCS)，积木参照 Mind+「颜色识别传感器 0.0.3」。
支持中文 / English（_locales）。

## 积木

| 积木 | 说明 |
| --- | --- |
| 初始化TCS34725颜色传感器 I2C地址 0x29 | 初始化传感器（I2C 地址 0x29） |
| 读取TCS34725颜色传感器 [红/绿/蓝] [转GAMMA/不转GAMMA] | 读取通道值，返回 0-255 |

## 转GAMMA 说明

- **不转GAMMA**：原始值按透明（Clear）通道归一化到 0-255。
- **转GAMMA**：归一化后再做 gamma 2.25 校正，使读数更接近人眼感知，
  与 Adafruit/Mind+ 老版 TCS34725 库一致。

## 使用

MakeCode → 扩展 → GitHub 导入 `ZRZ-0805/pxt-tcs34725-color-sensor`。

License: MIT
