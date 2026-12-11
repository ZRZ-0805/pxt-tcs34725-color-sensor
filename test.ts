// 初始化传感器
tcs34725.init();
// 读取红色，转GAMMA
basic.showNumber(tcs34725.readColor(tcs34725.ColorChannel.Red, tcs34725.GammaMode.Gamma));
// 读取绿色，不转GAMMA
basic.showNumber(tcs34725.readColor(tcs34725.ColorChannel.Green, tcs34725.GammaMode.NoGamma));
