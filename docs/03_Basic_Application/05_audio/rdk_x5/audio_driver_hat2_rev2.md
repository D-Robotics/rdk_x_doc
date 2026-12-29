---
sidebar_position: 3
title: 微雪 Audio Driver HAT REV2
description: 介绍微雪 Audio Driver HAT REV2 音频转接板的安装、配置与使用方法。
---

```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```

# 微雪 Audio Driver HAT REV2

## 产品简介
Audio Driver HAT REV2 是由微雪电子生产的一款音频转接板，采用 ES7210+ES8156 双 Codec 方案，可实现环形 4 麦克风录音、双通道音频播放、音频信号回采等功能。转接板外观如下图：

![image-audio-driver-hat](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-driver-hat.jpg)

关于音频子板的详细介绍，请参考 [Audio Driver HAT](https://www.waveshare.net/shop/Audio-Driver-HAT.htm)。

## 安装方法

- ### 硬件部署
1. 按照下图方式，将转接板接入 RDK X5 / RDK X5 Module 的 40pin header。  
![image-audio-driver-hat-setup](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-driver-hat-setup.jpg)

2. 3 个拨码开关全部拨到 `OFF` 位置。

- ### 软件配置
1. 使用 `srpi-config` 配置音频板  
进入 **3 Interface Options**->**I5 Audio**  
选择 `Audio Driver HAT V2`（3.6.0 起为 `Waveshare Audio Driver HAT V2`）：

   <DocScope versions="< 3.6.0" products="RDK-X5">

   ![image-audio-codec-select-hat-v2-rdkx5.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-codec-select-hat-v2-rdkx5.png)

   </DocScope>

   <DocScope versions=">= 3.6.0" products="RDK-X5">

   ![srpi-audio-menu-waveshare-v2.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/srpi-audio-menu-waveshare-v2.png)

   </DocScope>

2. 根据提示执行 `reboot` 命令，或者运行命令 `sync && reboot` 重启开发板，`cat /proc/asound/cards` 出现除了 `duplexaudio` 的声卡，说明转接板安装成功。
```shell
root@ubuntu:~# cat /proc/asound/cards 
 0 [duplexaudioi2s1]: simple-card - duplex-audio-i2s1
                      duplex-audio-i2s1
 1 [duplexaudio    ]: simple-card - duplex-audio
                      duplex-audio
```

- ### 卸载方法
1. 使用 `srpi-config` 配置音频板   
进入 **3 Interface Options**->**I5 Audio**  
选择 `UNSET`,即可卸载音频驱动和相关配置

2. 将载板拔掉。

## 运行

### 检查声卡设备

通过 `cat /proc/asound/cards` 命令确认声卡是否注册(上述有提到)
```shell
root@ubuntu:~# cat /proc/asound/cards 
 0 [duplexaudioi2s1]: simple-card - duplex-audio-i2s1
                      duplex-audio-i2s1
 1 [duplexaudio    ]: simple-card - duplex-audio
                      duplex-audio
```

通过 `cat /proc/asound/devices` 命令确认逻辑设备
```shell
root@ubuntu:~# cat /proc/asound/devices
  2: [ 0- 0]: digital audio playback
  3: [ 0- 1]: digital audio capture
  4: [ 0]   : control
  5: [ 1- 0]: digital audio playback
  6: [ 1- 0]: digital audio capture
  7: [ 1]   : control
 33:        : timer
```

通过 `ls /dev/snd/` 命令检查用户空间的实际设备文件
```shell
root@ubuntu:~# ls /dev/snd/
by-path  controlC0  controlC1  pcmC0D0p  pcmC0D1c  pcmC1D0c  pcmC1D0p  timer
```
通过上述查询，结合 [板载 Earphone 音频口](in_board_es8326.md#运行) 的介绍，可以确认，声卡 0 对应的是 `Audio Driver HAT REV2` 节点；设备也是存在的, 且设备号为 `0-0` 和 `0-1` , 实际我们操作的设备应该是 `pcmC0D0p` 和 `pcmC0D1c`。

板载声卡对应的是 1，设备号为 `1-0`，这里我们不会用到它。


- ### 录音操作

- **2 通道麦克风录音**  
  使用 tinycap 录制 2 通道音频：

  ```shell
  tinycap ./2chn_test.wav -D 0 -d 1 -c 2 -b 16 -r 48000 -p 512 -n 4 -t 5
  ```

- **4 通道麦克风录音**

  ```shell
  tinycap ./4chn_test.wav -D 0 -d 1 -c 4 -b 16 -r 48000 -p 512 -n 4 -t 5
  ```

### 播放操作

- **双通道音频播放**
  使用 tinyplay 播放录制好的 2 通道音频文件：

  ```shell
  tinyplay ./2chn_test.wav -D 0 -d 0
  ```

  ES8156 只有 2 路模拟输出。直接使用 `tinyplay` 播放 4 通道或 8 通道 PCM 时，需要按通道数设置 `-p`（4 通道 16-bit 用 `-p 512`，8 通道 16-bit 用 `-p 256`），否则可能报 `failed to open for pcm 0,0`。8 通道回采流程见“音频回采测试”一节。

### 音频回采测试

<DocScope versions=">= 3.6.0" products="RDK-X5">

3.6.0 及以后版本提供 `/app/cdev_demo/audio_echo_test` 回采示例。示例以 8 通道、16 kHz、16-bit 固定格式完成 5 秒录音、两轮回放和同步采集，并按各通道峰值自动输出 PASS 或 FAIL。ES8156 只有 2 路模拟输出，示例在应用层保持 8 通道数据，播放时通过 `plughw:0,0` 转为 2 通道。

1. 进入示例目录，编译并运行：

   ```shell
   cd /app/cdev_demo/audio_echo_test
   make
   ./audio_echo_test
   ```

2. 终端输出 `phase 1: speak into mic (5s)` 时，对着 Audio Driver HAT REV2 的麦克风说话或播放测试音 5 秒。示例随后自动执行 Phase 2，无需切换终端。

3. 按输出判定：
   - 出现 `PASS: PCB loopback ch7/ch8` 或 `PASS: wired loopback ch1-ch4`，且命令退出码为 0，表示示例定义的验证通过。
   - 需要专门验证板载回采通路时，以 `PASS: PCB loopback ch7/ch8` 为准；`PASS: wired loopback ch1-ch4` 表示扬声器声音被麦克风拾取，不代表 PCB 回采。
   - 出现 `FAIL` 时，先确认 HAT 声卡为 card 0（用 `cat /proc/asound/cards` 查看）、3 个拨码开关为 OFF、没有其他进程占用声卡，再重新运行示例。

示例说明与输出示例见 [audio_echo_test 示例介绍](../../02_cdev_demo_sample/audio_echo_test.md)。

</DocScope>

<DocScope versions="< 3.6.0" products="RDK-X5">
- **8 通道麦克风录音（含回采）**
  该音频板的回采信号映射在录音通道 7 和 8。需使用 8 通道录音命令（如果使用同一个 I2S，需要保持通道数、位深、采样率对齐，这款转接板根据拨码开关固定了一路 I2S），再进行回采的时候，要保持 playback 和 capture 的格式对齐：

  我们首先录制一段 16k、8ch、16bit 格式的音频数据，这一段用做回采时候的 playback 数据。

  ```shell
  tinycap ./8chn_echo_data.wav -D 0 -d 1 -c 8 -b 16 -r 16000 -p 256 -n 4 -t 5
  ```

  然后我们打开一个终端，开启录制进程，注意这里的格式对齐，我们这里设置了 50 秒的时间，这样可以有充足的时间来切换终端

  ```shell
  tinycap ./8chn_capture.wav -D 0 -d 1 -c 8 -b 16 -r 16000 -p 256 -n 4 -t 50
  ```

- **在刚才的终端同时启动格式对齐的 8 通道音频播放**

  ```shell
  tinyplay ./8chn_echo_data.wav -D 0 -d 0 -p 256
  ```
  这个 `8chn_echo_data.wav` 可以是自己制作的格式对齐的正弦波音频文件，这样方便分析。

- **分析回采信号**  
  录制完成后，可使用如 Audacity 等音频分析软件，打开 `8chn_capture.wav`，查看第 7、8 通道的波形或频谱，验证回采功能是否正常。

</DocScope>

## 常见问题排查

- 若未检测到声卡，请检查硬件连接和拨码开关设置是否正确。
- 若录音或播放无声，请确认音频文件格式、通道数与命令参数一致。
- 若回采通道无信号，请确认已正确使用 8 通道录音命令，如果是使用了同一组 I2S，请确认数据是否对齐。
- 若 `tinyplay` 播放 8 通道文件时报 `failed to open for pcm 0,0`，3.6.0 及以后版本请使用“音频回采测试”一节的 `audio_echo_test` 示例；3.6.0 以前版本手工播放 8 通道 16-bit 文件需加 `-p 256`（默认 `period_size=1024` 帧为 16384B，超过该 PCM 的 4096B 上限）。

如遇其他问题，可参考 [音频常见问题](../../../08_FAQ/04_multimedia.md#audio-常见问题) 获取更多帮助。