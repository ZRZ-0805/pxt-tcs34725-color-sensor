/**
* TCS34725 / TCS3400 颜色传感器，移植自 DFRobot_TCS Arduino 库
* (https://gitee.com/DFRobot/DFRobot_TCS)，积木参照 Mind+「颜色识别传感器」。
* I2C 地址默认 0x29（TCS34725）/ 0x39（TCS3400）。
*/
//% weight=100 color=#FF6B35 icon="\uf0e7" block="颜色识别传感器"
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
    const ID_TCS3400 = 0x90;        // TCS34_001_005
    const ID_ALT = 0x10;            // 库中允许的另一取值

    const ADDR_34725 = 0x29;
    const ADDR_3400 = 0x39;

    let _addr = ADDR_34725;
    let _it = 0xFF;                 // 默认 2.4ms（TCS34725_INTEGRATIONTIME_2_4MS）
    let _gain = 0x00;               // 默认 1X
    let _r = 0, _g = 0, _b = 0, _c = 0;  // 最近一次原始值（供色温/照度计算）

    /**
     * 颜色通道
     */
    export enum ColorChannel {
        //% block="红"
        Red = 0,
        //% block="绿"
        Green = 1,
        //% block="蓝"
        Blue = 2,
        //% block="透明"
        Clear = 3
    }

    /**
     * 是否转 GAMMA（gamma 2.25 校正）
     */
    export enum GammaMode {
        //% block="转GAMMA"
        Gamma = 1,
        //% block="不转GAMMA"
        NoGamma = 0
    }

    /**
     * 积分时间（寄存器值同 eIntegrationTime_t）
     */
    export enum IntegrationTime {
        //% block="2.4毫秒"
        MS2_4 = 0xFF,
        //% block="24毫秒"
        MS24 = 0xF6,
        //% block="50毫秒"
        MS50 = 0xEB,
        //% block="101毫秒"
        MS101 = 0xD5,
        //% block="154毫秒"
        MS154 = 0xC0,
        //% block="700毫秒"
        MS700 = 0x00
    }

    /**
     * 增益
     */
    export enum Gain {
        //% block="1倍"
        X1 = 0x00,
        //% block="4倍"
        X4 = 0x01,
        //% block="16倍"
        X16 = 0x02,
        //% block="60倍"
        X60 = 0x03
    }

    function writeReg(reg: number, value: number): void {
        let buf = pins.createBuffer(2);
        buf[0] = CMD | reg;
        buf[1] = value & 0xFF;
        pins.i2cWriteBuffer(_addr, buf);
        basic.pause(2);
    }

    function readReg(reg: number, len: number): Buffer {
        pins.i2cWriteNumber(_addr, CMD | reg, NumberFormat.UInt8BE);
        basic.pause(2);
        return pins.i2cReadBuffer(_addr, len);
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

    function begin(addr: number, expectedId: number): boolean {
        _addr = addr;
        let id = readReg(REG_ID, 1)[0];
        if (id !== expectedId && id !== ID_ALT) return false;
        writeReg(REG_ATIME, _it);
        writeReg(REG_CONTROL, _gain);
        writeReg(REG_ENABLE, ENABLE_PON);
        basic.pause(3);
        writeReg(REG_ENABLE, ENABLE_PON | ENABLE_AEN);
        return true;
    }

    /**
     * 初始化TCS34725颜色传感器，I2C地址 0x29
     */
    //% block="初始化TCS34725颜色传感器 I2C地址 0x29"
    export function init(): boolean {
        return begin(ADDR_34725, ID_TCS34725);
    }

    /**
     * 初始化TCS34725颜色传感器，自定义I2C地址
     */
    //% block="初始化TCS34725颜色传感器 I2C地址 %addr"
    //% addr.min=0 addr.max=127
    export function initWithAddress(addr: number): boolean {
        return begin(addr, ID_TCS34725);
    }

    /**
     * 初始化TCS3400颜色传感器，I2C地址 0x39
     */
    //% block="初始化TCS3400颜色传感器 I2C地址 0x39"
    export function init3400(): boolean {
        return begin(ADDR_3400, ID_TCS3400);
    }

    /**
     * 初始化TCS3400颜色传感器，自定义I2C地址
     */
    //% block="初始化TCS3400颜色传感器 I2C地址 %addr"
    //% addr.min=0 addr.max=127
    export function init3400WithAddress(addr: number): boolean {
        return begin(addr, ID_TCS3400);
    }

    function refreshRaw(): void {
        _c = readRegword(REG_CDATAL);
        _r = readRegword(REG_RDATAL);
        _g = readRegword(REG_GDATAL);
        _b = readRegword(REG_BDATAL);
        integrationDelay();
    }

    /**
     * 读取TCS34725颜色传感器某个通道的值（0-255，可按 clear 通道归一化并转GAMMA）
     */
    //% block="读取TCS34725颜色传感器 %channel %gammaMode"
    export function readColor(channel: ColorChannel, gammaMode: GammaMode): number {
        refreshRaw();
        let raw: number;
        if (channel === ColorChannel.Red) raw = _r;
        else if (channel === ColorChannel.Green) raw = _g;
        else if (channel === ColorChannel.Blue) raw = _b;
        else raw = _c;
        if (_c === 0) return 0;
        // 按 clear 通道归一化到 0-255（同 Adafruit_TCS34725 getRGB）
        let v = raw * 255 / _c;
        if (v > 255) v = 255;
        if (gammaMode === GammaMode.Gamma) {
            // gamma 2.25 校正（Mind+「转GAMMA」）
            v = 255 * Math.pow(v / 255, 2.25);
        }
        return Math.round(v);
    }

    /**
     * 读取原始通道值（未归一化，0-65535）
     */
    //% block="读取原始 %channel 值"
    export function readRaw(channel: ColorChannel): number {
        refreshRaw();
        if (channel === ColorChannel.Red) return _r;
        if (channel === ColorChannel.Green) return _g;
        if (channel === ColorChannel.Blue) return _b;
        return _c;
    }

    /**
     * 计算色温（McCamy 公式，基于最近一次原始值；需先读取）
     */
    //% block="计算色温"
    export function colorTemperature(): number {
        let X = -0.14282 * _r + 1.54924 * _g - 0.95641 * _b;
        let Y = -0.32466 * _r + 1.57837 * _g - 0.73191 * _b;
        let Z = -0.68202 * _r + 0.77073 * _g + 0.56332 * _b;
        let sum = X + Y + Z;
        if (sum <= 0) return 0;
        let xc = X / sum;
        let yc = Y / sum;
        let n = (xc - 0.3320) / (0.1858 - yc);
        return 449 * n * n * n + 3525 * n * n + 6823.3 * n + 5520.33;
    }

    /**
     * 计算照度 lux（基于最近一次原始值；需先读取）
     */
    //% block="计算照度"
    export function illuminance(): number {
        return -0.32466 * _r + 1.57837 * _g - 0.73191 * _b;
    }

    /**
     * 设置积分时间
     */
    //% block="设置积分时间 %it"
    export function setIntegrationTime(it: IntegrationTime): void {
        _it = it;
        writeReg(REG_ATIME, it);
    }

    /**
     * 设置增益
     */
    //% block="设置增益 %gain"
    export function setGain(gain: Gain): void {
        _gain = gain;
        writeReg(REG_CONTROL, gain);
    }

    /**
     * 启用传感器
     */
    //% block="启用颜色传感器"
    export function enable(): void {
        writeReg(REG_ENABLE, ENABLE_PON | ENABLE_AEN);
    }

    /**
     * 禁用传感器
     */
    //% block="禁用颜色传感器"
    export function disable(): void {
        let reg = readReg(REG_ENABLE, 1)[0];
        writeReg(REG_ENABLE, reg & ~(ENABLE_PON | ENABLE_AEN));
    }
}
