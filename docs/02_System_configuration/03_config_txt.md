---
sidebar_position: 3
title: config.txt 文件配置
description: 介绍 config.txt 配置文件的作用及常用配置项的设置方法。
---

# config.txt 文件配置

```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```


RDK 使用配置文件 `config.txt` 来设置一些启动时候的系统配置。`config.txt` 会在 `uboot` 阶段被读取，支持修改设备树的配置，IO 管脚状态，ION 内存，CPU 频率等。该文件通常可以从 Linux 访问 `/boot/config.txt`，并且必须以 `root` 用户身份进行编辑。如果在 `config.txt` 配置设置，但是该文件还不存在，只需将其创建为新的文本文件即可。

## 注意事项

:::info 注意

1. `config.txt` 配置文件仅适用于 `RDK X3`、`RDK X3 Module`、`RDK X5` 和 `RDK X5 Module` 开发板。

2. 系统版本不低于 `2.1.0`。

3. `miniboot` 版本不能低于 `20231126` 日期的版本。参考 [rdk-miniboot-update](../09_Appendix/rdk-command-manual/cmd_rdk-miniboot-update.md) 在板更新 miniboot。

4. 如果您在本配置文件添加了过滤项，那么使用 `srpi-config` 工具时请注意配置项是否会被过滤掉。

:::

## 设备树配置

### dtdebug

`dtdebug` 如果非零，在 `uboot` 阶段的设备树配置过程中会在串口输出配置日志。` dtdebug` 要先于 ` dtoverlay` 配置。

```text
dtdebug=1
```

### dtoverlay

支持设备树覆盖，提供更加灵活的设备树调整方式。

【RDK X3】例如通过 `ion_resize` 调整 `ION` 内存的大小，以下配置会修改 `ION` 内存大小为 `1GB`。

```Shell
dtoverlay=ion_resize,size=0x40000000
```

【RDK X5】通过 dtoverlay_spi5_spidev 增加/dev/spidev5.0（注意：CAN 设备也接到了 SPI5，spidev 和 CAN 只能二选一）

```Shell
dtoverlay=dtoverlay_spi5_spidev
```

### RDK X5 配置 ION

通过 ion_reserved_size，ion_carveout_size， ion_cma_size 修改 boot 环境变量，进而修改 ION 分区大小。

| boot 环境变量名         | dts 标签        | dts compatible 字符串 | 默认大小 |
| ----------------- | ------------ | ----------------- | ---- |
| ion_reserved_size | ion_reserved | ion-pool          | 320M |
| ion_carveout_size | ion_carveout | ion-carveout      | 320M |
| ion_cma_size      | ion_cma      | ion-cma           | 128M |

```Shell
ion=ion_reserved_size=0x14000000
ion=ion_carveout_size=0x14000000
ion=ion_cma_size=0x08000000
```

可以通过启动信息查看各个 ION 区域的大小：

```Shell
root@ubuntu:~# dmesg | grep "Reserved ion"
[    0.207939] Reserved ion-pool MEM start 0xa4100000, size 0x14000000
[    0.207964] Reserved ion-carveout MEM start 0xb8100000, size 0x14000000
[    0.208068] Reserved ion-cma MEM start 0xcc100000, size 0x8000000
```

### dtparam

支持设置 UART、I2C、SPI、I2S 等总线的使能与关闭。

目前支持的选项参数：

RDK X3 支持： uart3, spi0, spi1, spi2, i2c0, i2c1, i2c2, i2c3, i2c4, i2c5, i2s0, i2s1

RDK X5 支持： uart1, uart2, uart3, uart6, spi1, spi2, i2c0, i2c1, i2c4, i2c5, dw_i2s1

:::info 注意

RDK X5 需要注意管脚的复用关系，当一行的所有接口都为 disabled 时，引脚为 GPIO 功能脚

  | 功能 1 | 功能 2 | 
  | ---- | ---- |
  | uart3 | i2c5 |
  | i2c0 | pwm2 |
  | spi2 | pwm0 |
  | spi2 | pwm1 |
  | i2c1 | pwm3 |

:::

例如关闭串口 3：

```text
dtparam=uart3=off
```

例如打开 `i2c5`:

```text
dtparam=i2c5=on
```
<DocScope versions=">= 3.0.0" products="RDK-X3">
## RDK X3 CPU 频率

### arm_boost

当设置为 1 时，开启超频，RDK v1.x 版本最高频率提高到 1.5GHz，RDK V2.0 和 RDK Module 最高频率提高到 1.8GHz，通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_boost_frequencies` 获取使能 boost 后会开放哪些更高 CPU 频率。

默认不开启超频，设置 `arm_boost` 为 `1` 时开启，例如：

```text
arm_boost=1
```

### governor

CPU 频率的调度方式，有 `conservative ondemand userspace powersave performance schedutil` 方式可以选择， 通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_governors ` 获取可以设置的模式。

例如设置 `CPU` 运行在性能模式：

```text
governor=performance
```

有关 `CPU` 调度方式的说明请查阅 [X3 CPU 频率管理](./04_frequency_management.md#cpu-频率管理)。

### frequency

`governor` 设置为 `userspace` 时，可以通过本选型设置 `CPU` 运行在一个固定的频率上，目前一般可以设置 `240000 500000 800000 1000000 1200000 1500000 1800000` 这些频率，具体可以通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_frequencies` 获取可以设置的频率列表。

例如设置 `CPU` 降频运行在 `1GHz`：

```text
governor=userspace
frequency=1000000
```
</DocScope>

<DocScope versions=">= 3.5.0" products="RDK-X5">
## RDK X5 CPU 频率

有关 `CPU` 调度方式的说明请查阅 [X5 CPU 频率管理](./04_frequency_management.md#cpu-频率管理-1)，若计划进行超频，请务必先阅读文档中 `CPU 超频` 一节，全面了解风险与注意事项。

本处仅介绍通过 `config.txt` 进行的 配置方法，不包含调度策略或超频原理相关内容。

### arm_boost

当设置为 1 时，开启超频，RDK RDK X5 最高频率提高到 1.8GHz，通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_boost_frequencies` 获取使能 boost 后会开放哪些更高 CPU 频率。

默认不开启超频，设置 `arm_boost` 为 `1` 时开启，例如：

```text
arm_boost=1
```

### governor

CPU 频率的调度方式，有 `conservative ondemand userspace powersave performance schedutil ` 方式可以选择， 通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_governors` 获取可以设置的模式。

例如设置 `CPU` 运行在性能模式：

```text
governor=performance
```

### frequency

`governor` 设置为 `userspace` 时，可以通过本选型设置 `CPU` 运行在一个固定的频率上，目前一般可以设置 `300000 600000 1200000 1500000` 这些频率，具体可以通过 `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_frequencies` 获取可以设置的频率列表。

例如设置 `CPU` 降频运行在 `1.2GHz`：

```text
governor=userspace
frequency=1200000
```
</DocScope>

## IO 初始化

### GPIO

支持设置 IO 的功能复用，输入、输出模式，输出高、低电平，上下拉模式，应选择 BOARD 编码 对应的 GPIO 编号。

```shell
gpio:
ip - Input                             设置为输入模式
op - Output                            设置为输出模式
f0-f3 - Func0-Func3                    设置功能复用，X3 f3功能都是设置为io模式，X3的其他功能和X5的所有功能请查看40PIN 管脚定义,或查阅相关寄存器文档
dh - Driving high (for outputs)        输出高电平
dl - Driving low (for outputs)         输出低电平
pu - Pull up                           推挽上拉
pd - Pull down                         推挽下拉
pn/np - No pull                        无上下拉
```

### 示例

配置 `40Pin` 管脚上的 `GPIO5` 和 `GPIO6` 为 IO 模式：

```text
gpio=5=f3
gpio=6=f3
# 对于连续的管脚，也可以使用以下方式配置
gpio=5-6=f3
```

配置 `40Pin` 管脚上的 `GPIO5` 为输入模式：

```text
gpio=5=f3
gpio=5=ip
```

配置 `40Pin` 管脚上的 `GPIO6` 为输出模式，并且输出低电平：

```text
gpio=6=f3
gpio=6=op,dl
```

配置 `40Pin` 管脚上的 `GPIO6` 为输出模式，并且输出高电平，并且设置上拉：

```text
gpio=6=f3
gpio=6=op,dh,pu
```

## 温度控制

### throttling_temp

系统 CPU、BPU 降频温度点，温度超过该温度点时，CPU 和 BPU 会降低运行频率来减低功耗，CPU 最低降到 240MHz，BPU 最低降到 400MHz。 

例如设置降频温度为 `86℃`：

```text
throttling_temp=86000
```

### shutdown_temp

系统宕机温度点，如果温度超过该温度，为了保护芯片和硬件，系统会自动关机，建议对设备做好散热处理，避免设备宕机，因为宕机后设备不会自动重启。

例如设置宕机温度为 `112℃`：

```text
shutdown_temp=112000
```

<DocScope versions=">= 3.6.0" products="RDK-X5">

## 启动界面

RDK X5 系列（RDK X5、RDK X5 Module）的 U-Boot 在启动阶段读取 `x5_boot_ui`，决定屏幕显示 logo 还是显示 U-Boot 与内核的启动日志。镜像自带的 `/boot/config.txt` 中写的是 `x5_boot_ui=console`，所以烧录后默认按 `console` 运行；没有设置该项时按 `logo` 处理。串口在两种模式下都输出 U-Boot 和内核的启动日志。

| 取值 | U-Boot 阶段屏幕 | 内核启动后 |
| --- | --- | --- |
| `logo` | 显示 logo，U-Boot 日志只从串口输出 | 内核命令行 `console=ttyS0,<波特率> fbcon=map:1`，屏幕保持 logo，日志只从串口输出 |
| `console`（镜像默认） | 显示 U-Boot 日志 | 内核命令行 `console=tty0 console=ttyS0,<波特率>`，日志同时显示在屏幕和串口 |

`<波特率>` 与调试串口一致：RDK X5 为 115200，RDK X5 Module 为 921600，详见 [调试串口](../01_Quick_start/hardware_introduction/rdk_x5.md#debug_uart)。

镜像中的 `/boot/boot.scr` 是构建时由 `boot.cmd` 生成的启动脚本，运行时按最终生效的 `x5_boot_ui`（生效规则见下文）选择上面的两套内核命令行，两个内核命令行均保留串口 `console=ttyS0,<波特率>`，`/dev/console` 仍是串口，串口登录方式不变。修改 `config.txt` 不需要重新生成 `boot.scr`；如需修改 `boot.cmd`（例如修改波特率）并重新生成 `boot.scr`，保留 `x5_boot_ui=console` 分支即可，两套命令行都在 `boot.cmd` 里。

修改前先确认哪一项生效：

1. U-Boot 环境变量优先。`x5_boot_ui` 已在 U-Boot 环境变量中设置时，以环境变量为准，`config.txt` 中的同名项不会覆盖。可经串口进入 U-Boot 控制台，用 `printenv x5_boot_ui` 查看、`setenv x5_boot_ui`（不带值）删除、`saveenv` 保存后重启（镜像未提供 `fw_printenv` 工具）。
2. 环境变量未设置时才读 `config.txt`，按以下顺序查找，取到第一个有效的 `x5_boot_ui` 即停止：先 SD 卡（`mmc 1`）再 eMMC（`mmc 0`）；同一设备先读根文件系统分区的 `/boot/config.txt`，再读 FAT 分区的 `/config.txt`。因此插着 SD 卡时即使从 eMMC 启动，也会先读到 SD 卡里的配置。

需要屏幕只显示 logo、启动日志只从串口输出时，把 `/boot/config.txt` 中的该项改为 `logo` 并重启：

```shell
x5_boot_ui=logo
```

重启后屏幕只显示 logo，启动日志只从串口输出。

</DocScope>

## 选项过滤

支持使用 [] 设置过滤项，过滤项的设置需要在配置文件的尾部添加，因为文件前面未添加过滤项的部分属于 `all`，一旦添加过滤设置，则之后的配置只属于该过滤属性，直到配置文件结尾或者设置了另一个过滤项。

当前支持的过滤项以硬件型号为区分，支持以下过滤项：

| 过滤项    | 适配的型号               |
| --------- | ------------------------ |
| [all]     | 所有硬件，默认属性       |
| [rdkv1]   | RDK x3 v1.0，RDK x3 v1.1 |
| [rdkv1.2] | RDK x3 v1.2              |
| [rdkv2]   | RDK x3 v2.1              |
| [rdkmd]   | RDK x3 Module            |
| [x5-rdk]  | RDK X5 V0.1             |

## 电压域

### voltage_domain

配置 40pin 管脚的电压域，支持配置为 3.3V 和 1.8V，不配置时默认 3.3V。

本配置项需要配合硬件上的电压域切换的跳线帽使用。

:::info 注意

仅 RDK Modelu 支持本项配置。

:::

例如配置 `RDK X3 Module` 的 `40Pin` 工作在 `3v3` 电压模式，此处示例使用了 `[rdkmd]` 作为过滤项：

```text
# Voltage domain configuration for 40 Pin, 3.3V or 1.8V, defualt 3.3V
# Only RDK Module supported
[rdkmd]
voltage_domain=3.3V
```

