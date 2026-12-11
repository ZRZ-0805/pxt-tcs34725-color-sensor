# tcs34725-color-sensor

TCS34725 / TCS3400 颜色传感器 MakeCode 积木库，驱动移植自 DFRobot Arduino 库
[DFRobot_TCS](https://gitee.com/DFRobot/DFRobot_TCS)，积木样式参照 Mind+「颜色识别传感器 0.0.3」。

## 积木

| 积木 | 说明 |
| --- | --- |
| 初始化TCS34725颜色传感器 I2C地址 0x29 | 初始化传感器（默认地址 0x29），返回是否成功 |
| 初始化TCS34725颜色传感器 I2C地址 \[addr\] | 自定义 I2C 地址 |
| 初始化TCS3400颜色传感器 I2C地址 0x39 | 初始化 TCS3400（默认地址 0x39） |
| 读取TCS34725颜色传感器 \[红/绿/蓝/透明\] \[转GAMMA/不转GAMMA\] | 读取通道值（0-255） |
| 读取原始 \[通道\] 值 | 读取原始值（0-65535） |
| 计算色温 / 计算照度 | 基于最近一次原始值（McCamy 公式） |
| 设置积分时间 / 设置增益 / 启用 / 禁用 | 高级配置 |

## 转GAMMA 说明

- **不转GAMMA**：原始值按透明（Clear）通道归一化到 0-255。
- **转GAMMA**：归一化后再做 gamma 2.25 校正（`255 * (v/255)^2.25`），使颜色读数更接近人眼感知，
  与 Adafruit/Mind+ 老版 TCS34725 库的 gamma table 一致。

## 接线

传感器通过 I2C 连接 micro:bit（默认地址 0x29；TCS3400 为 0x39）。使用扩展板时请按板载说明确认引脚与地址。

## 示例

```blocks
初始化TCS34725颜色传感器 I2C地址 0x29
读取TCS34725颜色传感器 红 转GAMMA -> 显示数字
```

License: MIT
