---
sidebar_position: 3
title: config.txt configuration file
description: Configure system startup options in the config.txt configuration file.
---
# config.txt configuration file


```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```

RDK uses the configuration file `config.txt` to set system configurations during startup. `config.txt` is read during the `uboot` stage and supports modifications to device tree configurations, IO pin states, ION memory, CPU frequency, etc. This file is usually accessible from Linux at `/boot/config.txt` and must be edited as the `root` user. If the `config.txt` file does not exist but there are configuration settings, simply create it as a new text file.

## Notes

:::info Note

1. The `config.txt` configuration file is only applicable to the `RDK X3`, `RDK X3 Module`, `RDK X5`, and `RDK X5 Module` development boards and not for the `RDK Ultra` development board.

2. The system version must be at least `2.1.0`.

3. The `miniboot` version cannot be earlier than the version dated `20231126`. Refer to [rdk-miniboot-update](../09_Appendix/rdk-command-manual/cmd_rdk-miniboot-update.md) for updating the miniboot on the board.

4. If you add filtering items to this configuration file, check whether the `srpi-config` tool filters out the configuration items.

:::

## Device tree configuration

### dtdebug

If `dtdebug` is non-zero, it outputs configuration logs during the device tree configuration process in the `uboot` stage. `dtdebug` must be configured before `dtoverlay`.

```text
dtdebug=1
```

### dtoverlay

Supports device tree overlays, providing a more flexible way to adjust the device tree.

[RDK X3] For example, to adjust the size of `ION` memory using `ion_resize`, the following configuration changes the `ION` memory size to `1GB`.

```Shell
dtoverlay=ion_resize,size=0x40000000
```

[RDK X5] Use dtoverlay_spi5_spidev to add /dev/spidev5.0(Note: The CAN device has also received SPI5, so Spidev and CAN can only choose one from the other)

```Shell
dtoverlay=dtoverlay_spi5_spidev
```

### RDK X5 configuration ION

use ion_reserved_size, ion_carveout_size, ion_cma_size  to modify the ION partition size.

| boot name       | dts name        | dts compatible | size |
| ----------------- | ------------ | ----------------- | ---- |
| ion_reserved_size | ion_reserved | ion-pool          | 320M |
| ion_carveout_size | ion_carveout | ion-carveout      | 320M |
| ion_cma_size      | ion_cma      | ion-cma           | 128M |

```Shell
ion=ion_reserved_size=0x14000000
ion=ion_carveout_size=0x14000000
ion=ion_cma_size=0x08000000
```

To view the size of each ION region, check the boot information:

```Shell
root@ubuntu:~# dmesg | grep "Reserved ion"
[    0.207939] Reserved ion-pool MEM start 0xa4100000, size 0x14000000
[    0.207964] Reserved ion-carveout MEM start 0xb8100000, size 0x14000000
[    0.208068] Reserved ion-cma MEM start 0xcc100000, size 0x8000000
```


### dtparam

Supports enabling and disabling buses such as UART, I2C, SPI, I2S, etc.

Currently supported options:   
[RDK X3]: uart3, spi0, spi1, spi2, i2c0, i2c1, i2c2, i2c3, i2c4, i2c5, i2s0, i2s1

[RDK X5]: uart1, uart2, uart3, uart6, spi1, spi2, i2c0, i2c1, i2c4, i2c5, dw_i2s1  


:::info Note

The RDK X5 needs to pay attention to the pin multiplexing relationship. When all interfaces in a row are disabled, the pin functions as a GPIO pin.

  | Function 1 | Function 2 | 
  | ---- | ---- |
  | uart3 | i2c5 |
  | i2c0 | pwm2 |
  | spi2 | pwm0 |
  | spi2 | pwm1 |
  | i2c1 | pwm3 |

:::  

For example, to disable uart3:

```text
dtparam=uart3=off
```

For example, to enable i2c5:

```text
dtparam=i2c5=on
```

<DocScope versions=">=3.0.0" products="RDK-X3">
## CPU frequency

### arm_boost

When set to 1, enables overclocking. For RDK v1.x, the maximum frequency is increased to 1.5GHz. For RDK V2.0 and RDK Module, the maximum frequency is increased to 1.8GHz. Use `cat /sys/devices/system/cpu/cpufreq/scaling_boost_frequencies` to retrieve the higher CPU frequencies enabled by boost.

By default, overclocking is disabled. Set `arm_boost` to `1` to enable, for example:

```text
arm_boost=1
```

### governor

The scheduling method for CPU frequency. Various options like `conservative`, `ondemand`, `userspace`, `powersave`, `performance`, and `schedutil` are available. Use `cat /sys/devices/system/cpu/cpufreq/scaling_available_governors` to get the available modes.

For example, setting the CPU to run in performance mode:

```text
governor=performance
```

Refer to [CPU Frequency Management](./04_frequency_management.md#cpu-frequency-management) for more information on CPU scheduling methods.

### frequency

When `governor` is set to `userspace`, this option allows the CPU to run at a fixed frequency. Currently, common frequencies like `240000, 500000, 800000, 1000000, 1200000, 1500000, 1800000` can be set. Use `cat /sys/devices/system/cpu/cpufreq/scaling_available_frequencies` to get the list of available frequencies.

For example, setting the CPU to run at 1GHz:

```text
governor=userspace
frequency=1000000
```

</DocScope>
<DocScope versions=">=3.5.0" products="RDK-X5">
## RDK X5 CPU frequency

For details about `CPU` scheduling methods, please refer to [X5 CPU Frequency Management](./04_frequency_management.md#cpu-frequency-management-1). If you plan to `overclock`, be sure to read the section on CPU Overclocking in the document to fully understand the risks and precautions.  

This section only introduces the configuration method via `config.txt` and does not include content related to scheduling policies or the principles of overclocking.

---

### arm_boost

When set to `1`, this option enables overclocking and increases the maximum frequency of the RDK X5 to 1.8GHz. After boosting, run the following command to check which higher CPU frequencies are enabled:

```bash
arm_boost=1

```  
### governor

Select the CPU frequency scheduling method from `conservative ondemand userspace powersave performance schedutil`. To list the available modes, run `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_governors`.

For example, to set the `CPU` to run in performance mode:

```text
governor=performance
```

### frequency

When `governor` is `userspace`, use this option to run the `CPU` at a fixed frequency. You can generally set frequencies such as `300000 600000 1200000 1500000`. To see the exact list of available frequencies, run `cat /sys/devices/system/cpu/cpufreq/policy0/scaling_available_frequencies`.

For example, to set the `CPU` to run at a reduced frequency of `1.2GHz`:  

```text
governor=userspace
frequency=1200000
```

</DocScope>

## IO initialization

### GPIO

Supports configuring IO functionality, including multiplexing, input/output modes, high/low output levels, and pull-up/pull-down modes.

```shell
gpio:
ip - Input                             Set as input mode
op - Output                            Set as output mode
f0-f3 - Func0-Func3                    Set function multiplexing (f3 sets to IO mode, refer to the register manual for other functions)
dh - Driving high (for outputs)        Output high level
dl - Driving low (for outputs)         Output low level
pu - Pull up                           Enable pull-up
pd - Pull down                         Enable pull-down
pn/np - No pull                        No pull-up or pull-down
```


### Example

Configure `GPIO5` and `GPIO6` on `40Pin` as IO mode:

```text
gpio=5=f3
gpio=6=f3
# For consecutive pins, you can also configure them in the following way
gpio=5-6=f3
```

Configure `GPIO5` on `40Pin` as input mode:

```text
gpio=5=f3
gpio=5=ip
```

Configure `GPIO6` on `40Pin` as output mode and drive low level:

```text
gpio=6=f3
gpio=6=op,dl
```

Configure `GPIO6` on `40Pin` as output mode, drive high level and set pull up:

```text
gpio=6=f3
gpio=6=op,dl,pu
```

## Temperature control

### throttling_temp

The temperature threshold at which the system CPU and BPU throttle. When the temperature exceeds this point, the CPU and BPU lower their operating frequency to reduce power consumption. The CPU can go as low as 240MHz, while the BPU can go as low as 400MHz.  

For example, set the downclock temperature to `86℃`:

```text
throttling_temp=86000
```

### shutdown_temp

Shutdown temperature point of the system. If the temperature exceeds this point, the system automatically shuts down to protect the chip and hardware. To avoid shutdown, dissipate heat from the device, because the device does not restart automatically after shutdown.  

For example, set the shutdown temperature to  `112℃`:

```text
shutdown_temp=112000
```

<DocScope versions=">= 3.6.0" products="RDK-X5">

## Boot screen

On the RDK X5 series (RDK X5 and RDK X5 Module), U-Boot reads `x5_boot_ui` during boot to decide whether the screen displays the logo or the U-Boot and kernel boot logs. The `/boot/config.txt` in the image contains `x5_boot_ui=console`, so the board uses `console` by default after flashing; if this item is not set, it uses `logo`. The serial port outputs U-Boot and kernel boot logs in both modes.

| Value | U-Boot Screen | After Kernel Boot |
| --- | --- | --- |
| `logo` | Displays the logo; U-Boot logs are output only to the serial port | Kernel command line `console=ttyS0,<baudrate> fbcon=map:1`; the screen stays on the logo and logs are output only to the serial port |
| `console` (image default) | Displays U-Boot logs | Kernel command line `console=tty0 console=ttyS0,<baudrate>`; logs are output to both the screen and the serial port |

`<baudrate>` matches the debug serial port: 115200 for RDK X5 and 921600 for RDK X5 Module. For details, see [Debug Serial Port](../01_Quick_start/hardware_introduction/rdk_x5.md#debug_uart).

The `/boot/boot.scr` in the image is a boot script generated from `boot.cmd` at build time. At runtime, it selects between the two kernel command lines above based on the effective `x5_boot_ui` (see the rules below). Both kernel command lines retain the serial console `console=ttyS0,<baudrate>`, so `/dev/console` remains the serial port and serial login is unchanged. Modifying `config.txt` does not require regenerating `boot.scr`; if you modify `boot.cmd` (for example, to change the baud rate) and regenerate `boot.scr`, keep the `x5_boot_ui=console` branch, as both command lines are in `boot.cmd`.

Before modifying, confirm which setting takes effect:

1. U-Boot environment variables take precedence. If `x5_boot_ui` is already set in the U-Boot environment, the environment variable applies, and the entry with the same name in `config.txt` does not override it. You can enter the U-Boot console through the serial port, view the value with `printenv x5_boot_ui`, delete it with `setenv x5_boot_ui` (without a value), save with `saveenv`, and reboot (the image does not provide the `fw_printenv` tool).
2. Only when the environment variable is not set does U-Boot read `config.txt`. It searches in the following order and stops at the first valid `x5_boot_ui`: the SD card (`mmc 1`) first, then eMMC (`mmc 0`); on the same device, it reads `/boot/config.txt` on the root filesystem partition first, then `/config.txt` on the FAT partition. Therefore, if an SD card is inserted, its configuration is read first even when the board boots from eMMC.

To make the screen display only the logo and send boot logs only to the serial port, change this item in `/boot/config.txt` to `logo` and reboot:

```shell
x5_boot_ui=logo
```

After rebooting, the screen displays only the logo and boot logs are output only to the serial port.

</DocScope>

## Option filtering

Supports the use of [] to set filtering items. The filtering items need to be added at the end of the configuration file, because the part before the filtering item is considered 'all'. Once a filtering setting is added, the subsequent configurations belong to that filtering attribute until the end of the configuration file or another filtering item is set.

The following filtering items apply to different hardware models:

| Filtering Item | Compatible Models         |
| -------------- | ------------------------- |
| [all]          | All hardware, default     |
| [rdkv1]        | RDK x3 v1.0, RDK x3 v1.1  |
| [rdkv1.2]      | RDK x3 v1.2               |
| [rdkv2]        | RDK x3 v2.1               |
| [rdkmd]        | RDK x3 Module             |
| [x5-rdk]  | RDK X5 V0.1             |

## Voltage domain

### voltage_domain

Configures the voltage domain of the 40-pin, supporting configuration as 3.3V or 1.8V. If not configured, the default is 3.3V.

This configuration item needs to be used in conjunction with the jumper cap for voltage domain switching on the hardware.

:::info Note

Only RDK Module supports this configuration.

:::

For example, to configure the 40-pin of the `RDK Module` to work in `3v3` voltage mode, the following example uses `[rdkmd]` as the filtering item:

```text
# Voltage domain configuration for 40 Pin, 3.3V or 1.8V, defualt 3.3V
# Only RDK Module supported
[rdkmd]
voltage_domain=3.3V
```