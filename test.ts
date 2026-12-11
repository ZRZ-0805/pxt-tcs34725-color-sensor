// 初始化传感器
tcs34725.init();
// 读取红色，转GAMMA
let r = tcs34725.readColor(tcs34725.ColorChannel.Red, tcs34725.GammaMode.Gamma);
basic.showNumber(r);
// 读取绿色，不转GAMMA
let g = tcs34725.readColor(tcs34725.ColorChannel.Green, tcs34725.GammaMode.NoGamma);
basic.showNumber(g);
// 原始值与色温/照度
let c = tcs34725.readRaw(tcs34725.ColorChannel.Clear);
basic.showNumber(tcs34725.colorTemperature());
basic.showNumber(tcs34725.illuminance());
