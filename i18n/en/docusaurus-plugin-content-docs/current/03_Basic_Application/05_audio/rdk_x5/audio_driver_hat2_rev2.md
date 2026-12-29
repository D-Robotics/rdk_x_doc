---
sidebar_position: 3
title: Waveshare Audio Driver HAT REV2
description: Install, configure, and use the Waveshare Audio Driver HAT REV2 audio board.
---

```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```

# Waveshare Audio Driver HAT REV2

## Product overview
The Audio Driver HAT REV2, produced by Waveshare Electronics, is an audio expansion board featuring the ES7210+ES8156 dual Codec solution. It supports 4-channel circular microphone recording, dual-channel audio playback, audio loopback, and more. The board is shown below:

![image-audio-driver-hat](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-driver-hat.jpg)

For detailed information about the audio sub-board, please refer to the [Audio Driver HAT](https://www.waveshare.net/shop/Audio-Driver-HAT.htm).

## Install the HAT

- ### Connect the hardware
1. Connect the expansion board to the 40-pin header of the RDK X5 / RDK X5 Module as shown below.  
![image-audio-driver-hat-setup](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-driver-hat-setup.jpg)

2. Set all 3 DIP switches to the `OFF` position.

- ### Configure the software
1. Use `srpi-config` to configure the audio board.  
Go to **3 Interface Options** -> **I5 Audio**  
Select `Audio Driver HAT V2` (named `Waveshare Audio Driver HAT V2` from 3.6.0):

   <DocScope versions="< 3.6.0" products="RDK-X5">

   ![image-audio-codec-select-hat-v2-rdkx5.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/image-audio-codec-select-hat-v2-rdkx5.png)

   </DocScope>

   <DocScope versions=">= 3.6.0" products="RDK-X5">

   ![srpi-audio-menu-waveshare-v2.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/02_audio/image/srpi-audio-menu-waveshare-v2.png)

   </DocScope>

2. Follow the prompts to execute the `reboot` command, or run `sync && reboot` to restart the board. If `cat /proc/asound/cards` shows a sound card other than `duplexaudio`, the expansion board is installed successfully.
```shell
root@ubuntu:~# cat /proc/asound/cards 
 0 [duplexaudioi2s1]: simple-card - duplex-audio-i2s1
                      duplex-audio-i2s1
 1 [duplexaudio    ]: simple-card - duplex-audio
                      duplex-audio
```

- ### Uninstall the HAT
1. Use `srpi-config` to configure the audio board.  
Go to **3 Interface Options** -> **I5 Audio**  
Select `UNSET` to uninstall the audio driver and related configurations.

2. Remove the expansion board.

## Use the HAT

### Check the sound card

Check if the sound card exists and verify the device number.

To confirm the sound card is registered (as mentioned above):
```shell
root@ubuntu:~# cat /proc/asound/cards 
 0 [duplexaudioi2s1]: simple-card - duplex-audio-i2s1
                      duplex-audio-i2s1
 1 [duplexaudio    ]: simple-card - duplex-audio
                      duplex-audio
```

Confirm the logical device by using the command `cat /proc/asound/devices`:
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

Check the actual device files in user space through the `ls /dev/snd/` command:
```shell
root@ubuntu:~# ls /dev/snd/
by-path  controlC0  controlC1  pcmC0D0p  pcmC0D1c  pcmC1D0c  pcmC1D0p  timer
```
From the above, and with reference to the [Onboard Earphone Audio Port](in_board_es8326.md#operation), you can confirm that sound card 0 corresponds to the `Audio Driver HAT REV2` node; the devices exist, and the device numbers are `0-0` and `0-1`. The actual devices to operate are `pcmC0D0p` and `pcmC0D1c`.

The onboard sound card corresponds to 1, with device number `1-0`, which is not used here.

- ### Record audio

- 2-channel microphone recording:

```shell
tinycap ./2chn_test.wav -D 0 -d 1 -c 2 -b 16 -r 48000 -p 512 -n 4 -t 5
```

- 4-channel microphone recording:

```shell
tinycap ./4chn_test.wav -D 0 -d 1 -c 4 -b 16 -r 48000 -p 512 -n 4 -t 5
```

### Play audio

- Dual-channel audio playback (4-channel playback is not supported):

```shell
tinyplay ./2chn_test.wav -D 0 -d 0
```


### Test audio loopback

<DocScope versions=">= 3.5.0" products="RDK-X5">
- **8-Channel Microphone Recording (Including Loopback)**  
  The loopback signal of this audio board is mapped to recording channels 7 and 8. Use the 8-channel recording command (if the same I2S is used, keep the channel count, bit depth, and sample rate aligned; this adapter board fixes one I2S path via the DIP switches). When performing loopback, keep the playback and capture formats aligned:

  First, record a segment of 16 kHz, 8-channel, 16-bit audio data to use as the playback data for loopback:

  ```shell
  tinycap ./8chn_echo_data.wav -D 0 -d 1 -c 8 -b 16 -r 16000 -p 256 -n 4 -t 5
  ```

  Then open a terminal and start the recording process. Pay attention to the format alignment here; we set 50 seconds so there is enough time to switch terminals:

  ```shell
  tinycap ./8chn_capture.wav -D 0 -d 1 -c 8 -b 16 -r 16000 -p 256 -n 4 -t 50
  ```

- **Start 8-channel audio playback with the aligned format in the terminal used above**

  ```shell
  tinyplay ./8chn_echo_data.wav -D 0 -d 0
  ```
  This `8ch_test.wav` can be a self-made format-aligned sine wave audio file, which makes analysis easier.

- **Analyze the loopback signal**  
  After recording, use audio analysis software such as Audacity to open `8chn_test.wav` and view the waveform or spectrum of channels 7 and 8 to verify whether the loopback function works properly.

</DocScope>

## Troubleshooting

- If no sound card is detected, check whether the hardware connection and DIP switch settings are correct.
- If there is no sound during recording or playback, confirm that the audio file format, channel count, and command parameters match.
- If there is no signal in the loopback channel, confirm that the 8-channel recording command is used correctly; if the same I2S group is used, confirm whether the data is aligned.

For other issues, refer to [Audio FAQ](../../../08_FAQ/04_multimedia.md) for more help.
