/**
* TCS34725 颜色传感器，移植自 DFRobot_TCS Arduino 库
* (https://gitee.com/DFRobot/DFRobot_TCS)，积木参照 Mind+「颜色识别传感器」。
*/
//% weight=100 color=#FF6B35 icon="\uf1fb" block="Color Sensor"
namespace tcs34725 {
    // ---- 寄存器（同 DFRobot_TCS34.h）----
    const CMD = 0x80;               // TCS34_COMMAND_BIT
    const REG_ENABLE = 0x00;
    const REG_ATIME = 0x01;
    const REG_CONTROL = 0x0F;
    const REG_ID = 0x12;
    const REG_CDATAL = 0x14;
    const REG_RDATAL = 0x16;
    const REG_GDATAL = 0x18;
    const REG_BDATAL = 0x1A;

    const ENABLE_PON = 0x01;
    const ENABLE_AEN = 0x02;

    const ID_TCS34725 = 0x44;       // TCS34_721_725
    const ID_ALT = 0x10;            // 库中允许的另一取值

    const ADDR = 0x29;              // TCS34725_ADDRESS
    const IT_DEFAULT = 0xFF;        // 2.4ms（TCS34725_INTEGRATIONTIME_2_4MS）

    let _it = IT_DEFAULT;
    let _gain = 0x00;               // 1X

    /**
     * 颜色通道
     */
    export enum ColorChannel {
        //% block="Red"
        Red = 0,
        //% block="Green"
        Green = 1,
        //% block="Blue"
        Blue = 2
    }

    /**
     * 是否转 GAMMA（gamma 2.25 校正）
     */
    export enum GammaMode {
        //% block="with GAMMA"
        Gamma = 1,
        //% block="no GAMMA"
        NoGamma = 0
    }

    function writeReg(reg: number, value: number): void {
        let buf = pins.createBuffer(2);
        buf[0] = CMD | reg;
        buf[1] = value & 0xFF;
        pins.i2cWriteBuffer(ADDR, buf);
        basic.pause(2);
    }

    function readReg(reg: number, len: number): Buffer {
        pins.i2cWriteNumber(ADDR, CMD | reg, NumberFormat.UInt8BE);
        basic.pause(2);
        return pins.i2cReadBuffer(ADDR, len);
    }

    function readRegword(reg: number): number {
        let b = readReg(reg, 2);
        return b[0] | (b[1] << 8);
    }

    /** getRGBC 后按积分时间等待（同 DFRobot_TCS34725.cpp） */
    function integrationDelay(): void {
        switch (_it) {
            case 0xFF: basic.pause(3); break;
            case 0xF6: basic.pause(24); break;
            case 0xEB: basic.pause(50); break;
            case 0xD5: basic.pause(101); break;
            case 0xC0: basic.pause(154); break;
            case 0x00: basic.pause(700); break;
        }
    }

    /**
     * 初始化TCS34725颜色传感器 I2C地址 0x29
     */
    //% block="init TCS34725 color sensor I2C address 0x29"
    export function init(): void {
        // 读 ID 校验（TCS34721/725 = 0x44，或 0x10）
        let id = readReg(REG_ID, 1)[0];
        if (id !== ID_TCS34725 && id !== ID_ALT) return;
        // 积分时间、增益
        writeReg(REG_ATIME, _it);
        writeReg(REG_CONTROL, _gain);
        // 使能：PON -> 延时 -> PON|AEN（同 DFRobot_TCS34::enable）
        writeReg(REG_ENABLE, ENABLE_PON);
        basic.pause(3);
        writeReg(REG_ENABLE, ENABLE_PON | ENABLE_AEN);
    }

    /**
     * 读取TCS34725颜色传感器某通道的值（0-255）
     */
    //% block="read TCS34725 color sensor %channel %gammaMode"
    export function readColor(channel: ColorChannel, gammaMode: GammaMode): number {
        // 读 RGBC 原始值（同 getRGBC）
        let c = readRegword(REG_CDATAL);
        let r = readRegword(REG_RDATAL);
        let g = readRegword(REG_GDATAL);
        let b = readRegword(REG_BDATAL);
        integrationDelay();

        let raw: number;
        if (channel === ColorChannel.Red) raw = r;
        else if (channel === ColorChannel.Green) raw = g;
        else raw = b;

        if (c === 0) return 0;
        // 按 clear 通道归一化到 0-255（同 Adafruit_TCS34725 getRGB）
        let v = raw * 255 / c;
        if (v > 255) v = 255;
        if (gammaMode === GammaMode.Gamma) {
            // gamma 2.25 校正（Mind+「转GAMMA」）
            v = 255 * Math.pow(v / 255, 2.25);
        }
        return Math.round(v);
    }
}