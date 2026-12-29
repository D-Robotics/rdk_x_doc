---
sidebar_position: 2
title: RDK IMU Module (BMI088)
description: Install, configure, and read data from the RDK IMU Module (BMI088) on RDK X5.
---
```mdx-code-block
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
```

# RDK IMU Module (BMI088)

## Product overview

The RDK IMU Module is the official IMU accessory from D-Robotics. It uses the Bosch **BMI088** solution, integrating a 3-axis gyroscope and a 3-axis accelerometer. It connects to RDK development boards via **I2C** or **SPI**. Raw sensor data can be read through the Linux IIO subsystem.

:::info Supported Platforms
This document applies to **RDK X5 / RDK X5 Module**. System image **3.4.x** is recommended (compatible with 3.5.x).
:::

## Install the module

### Connect the hardware

<Tabs groupId="bmi088-interface">
<TabItem value="i2c" label="I2C Interface">

![rdk_x5_bmi088_hw_connect.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_hw_connect.png)

1. Connect the RDK IMU Module to the RDK X5 40-pin header according to the product manual.
2. Ensure the power and I2C pin connections are secure.

When using the I2C interface, run the following command to verify that the IMU is detected:

```shell
i2cdetect -y -r 5
```

![rdk_x5_bmi088_i2cdetect.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_i2cdetect.png)


</TabItem>
<TabItem value="spi" label="SPI Interface">

1. Connect the RDK IMU Module to the RDK X5 40-pin header according to the product manual.
2. Pay special attention to the carrier board header pins and ensure they are all inserted on the SPI side.

   ![rdk_x5_bmi088_hw_connect_spi.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_hw_connect_spi.png)

</TabItem>
</Tabs>

### Configure the software

Run `sudo srpi-config` in a full-screen terminal and select the corresponding IMU option based on the interface type:

<Tabs groupId="bmi088-interface">
<TabItem value="i2c" label="I2C Interface">

1. Go to **3 Interface Options** → **I6 IMU**

   ![rdk_x5_bmi088_srpiconfig_1.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_1.png)

   ![rdk_x5_bmi088_srpiconfig_2.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_2.png)

2. Select `BMI088-I2C-Interface`

   ![rdk_x5_bmi088_srpiconfig_3.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_3.png)

3. Select **Finish**, confirm, and choose **Yes** to reboot

   ![rdk_x5_bmi088_srpiconfig_4.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_4.png)

   ![rdk_x5_bmi088_srpiconfig_5.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_5.png)






</TabItem>
<TabItem value="spi" label="SPI Interface">

1. Go to **3 Interface Options** → **I6 IMU**

   ![rdk_x5_bmi088_srpiconfig_6.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_6.png)

   ![rdk_x5_bmi088_srpiconfig_7.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_7.png)

2. Select `BMI088-SPI-Interface`

   ![rdk_x5_bmi088_srpiconfig_8.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_8.png)

3. Select **Finish**, confirm, and reboot

   ![rdk_x5_bmi088_srpiconfig_9.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_9.png)

   ![rdk_x5_bmi088_srpiconfig_10.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_srpiconfig_10.png)

</TabItem>
</Tabs>

### Uninstall the module

1. Go to `srpi-config` → **3 Interface Options** → **I6 IMU**
2. Select `UNSET` to remove the IMU driver and related configuration
3. Power off the board and remove the IMU module

## Use the module

<Tabs groupId="bmi088-verify">
<TabItem value="i2c-verify" label="I2C Interface">

### Check I2C devices

With the **I2C interface**, scan the I2C bus (bus number `5` is commonly used on RDK X5; adjust based on your wiring):

```shell
i2cdetect -y -r 5
```
![rdk_x5_bmi088_i2cdetect_2.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_i2cdetect_2.png)

If the scan shows one address as `UU` and another as `69`, **power off and reboot** the board before continuing.

Check input event nodes (the event number may vary depending on mount order):

```shell
ls /dev/input
```

Check IIO device nodes:

```shell
ls /sys/bus/iio/devices/
```

### Verify I2C data

Read IIO nodes directly for verification (the `iio:device` number should match the output of `ls /sys/bus/iio/devices/`):

```shell
cat /sys/bus/iio/devices/iio:device1/gyr_val
```

If you can read the correct `name` and values, the I2C path is working.

</TabItem>
<TabItem value="spi-verify" label="SPI Interface">

### Check SPI devices

For this IMU, you can check whether registration succeeded directly:

```shell
dmesg | grep BS_LOG
```
![rdk_x5_bmi088_spi_dmesg.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_spi_dmesg.png)

### Verify SPI data

Read IIO nodes directly for verification (the `iio:device` number should match the output of `ls /sys/bus/iio/devices/`):

```shell
cat /sys/bus/iio/devices/iio:device1/gyr_val
```

If you can read the correct `name` and values, the SPI path is working. Example output:

![rdk_x5_bmi088_spi_cat_gyr_name.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_spi_cat_gyr_name.png)

![rdk_x5_bmi088_spi_cat_gyr_val.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_spi_cat_gyr_val.png)

![rdk_x5_bmi088_spi_cat_acc_val.png](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/03_Basic_Application/07_accessory_instructions/imu/rdk_x5_bmi088_spi_cat_acc_val.png)

Note: The actual IIO node numbers may differ depending on registered devices on the board. Always verify on your device.

</TabItem>
</Tabs>

### Read data through the Input EVENT interface

Above, IIO nodes were used to check whether the driver is up and whether data can be read. If your application requires **SLAM, image stabilization (EIS), AR/VR, multi-sensor fusion**, or similar capabilities, `cat`-ing sysfs is often not enough—you need to know **which hardware sampling instant each piece of data corresponds to**.

For this purpose, in addition to IIO, the BMI088 driver also provides a **Linux Input EVENT interface**: data is **continuously pushed** through `/dev/input/eventX`, and each frame carries a **hardware timestamp**. The on-board sample program `sample_imu_input` demonstrates how to read and validate this interface.

#### Data format

One IMU frame can be understood as **9 small packets + 1 end signal**:

1. The driver reports 9 `EV_MSC` events in sequence (code is fixed at `0x04`), carrying acceleration XYZ, gyroscope XYZ, the high and low 32 bits of the timestamp, and the interrupt count;
2. Finally, an `EV_SYN / SYN_REPORT` indicates the end of the frame; the application then combines the 9 fields into a complete frame.

The fields are as follows:

| Order | Content | Description |
|------|------|------|
| 0–2 | ACC X/Y/Z | Raw acceleration values (16-bit signed, unit LSB) |
| 3–5 | GYRO X/Y/Z | Raw gyroscope values (16-bit signed, unit LSB) |
| 6–7 | Timestamp high/low 32 bits | Combined into a 64-bit integer in **nanoseconds (ns)**, representing the hardware sampling time |
| 8 | Interrupt count | Cumulative interrupt count on the driver side, useful for observing whether sampling is continuous |

:::info Note: two different timestamps
- `ev.time` in the `input_event` struct: the time when the kernel received the event, **not** the IMU sampling time;
- Hardware sampling timestamp: packed and reported by the driver in the `ev.value` of the MSC field.
:::

BMI088 and ICM42688 use the **same** reporting protocol; the following uses the RDK IMU Module (BMI088) as an example.

#### Find the event node for the IMU

The Input device name registered by the driver is **`bmi088-sensor`**. Run on the board:

```shell
grep -A5 bmi088-sensor /proc/bus/input/devices
```

Example output:

```shell
N: Name="bmi088-sensor"
P: Phys=bmi088/input0
S: Sysfs=/devices/virtual/input/input1
U: Uniq=
H: Handlers=event1
B: PROP=0
```

Look at the `H: Handlers=` line: here it is **`event1`**, corresponding to the device path **`/dev/input/event1`**.

On different boards and with different peripheral mount orders, the `event` number may change. **Always use the result of `grep`; do not copy the number from the documentation.**

#### Run the sample program

The sample program is preinstalled at the following path on the board:

```shell
/app/platform_samples/sample_imu/sample_imu_input/sample_imu_input
```

Change to the directory and run it (replace `event1` with the actual node obtained in the previous step):

```shell
cd /app/platform_samples/sample_imu/sample_imu_input
./sample_imu_input /dev/input/event1
```

You can also omit the argument; the program opens `/dev/input/event1` by default (only applicable when that node actually corresponds to the IMU).

After starting, the program **continuously prints** each frame's data. Gently shake the IMU and observe whether the ACC and GYRO values change accordingly. Press **`Ctrl + C`** to exit; on exit, it prints frame interval statistics and the cumulative lost frame count.

#### View the output

One line per frame, similar to:

```text
ACC(ax,ay,az) | GYRO(gx,gy,gz) | TS:1234567890 ns | Lost: 0 | EventCount: 10 | up_count: 100 | lower_count: -
```

| Field | Meaning |
|------|------|
| `ACC` / `GYRO` | Six-axis **raw LSB** values, not m/s² or rad/s |
| `TS` | **Hardware sampling timestamp** of this frame (ns) |
| `Lost` | Cumulative lost frame count |
| `up_count` | Driver interrupt count (corresponds to field 9 of the protocol) |

The sample program includes packet loss detection: if the interval between the hardware timestamps of two adjacent frames **exceeds 3.5 ms**, it prints `[ERROR] IMU data lost` and increments `Lost` by 1. Occasional warnings can be monitored first; if they occur frequently, check the wiring and power supply, or power off and restart the board before testing again.

#### Development reference

To read data in your own C/C++ program, the core flow is:

1. `open("/dev/input/eventX", O_RDONLY)` to open the device;
2. Loop `read(fd, &ev, sizeof(ev))`;
3. When `ev.type == EV_MSC && ev.code == 0x04`, buffer `ev.value` in order;
4. When `ev.type == EV_SYN && ev.code == SYN_REPORT` and all 9 fields have been received, parse the six axes, combine the timestamp, and process the next frame.

Reference implementation:

On-board path: `/app/multimedia_samples/sample_imu/sample_imu_input/sample_imu_input.c`.

Source path: `/source/hobot-multimedia-samples/debian/app/multimedia_samples/sample_imu/sample_imu_input/sample_imu_input.c`.

## Troubleshooting

- **`i2cdetect` shows one `UU` and one `69`**: Power off and reboot the board, then scan again.
- **IIO device not found**: Confirm the correct interface type is selected in `srpi-config` and the board has been rebooted.
- **Device number differs from examples**: Use the actual registration results on your board.
- **sample_imu_input fails to open or has no data**: Confirm BMI088 (I2C/SPI) is enabled in `srpi-config` and the board has been rebooted; use `grep -A5 bmi088-sensor /proc/bus/input/devices` to verify that the `event` number matches the command.
