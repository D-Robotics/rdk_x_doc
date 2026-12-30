---
sidebar_position: 2
title: "Flash system image"
description: "Use Rufus, RDK Studio, or XBurn to write an Ubuntu system image to a microSD card or eMMC"
---

import DocScope from '@site/src/components/DocScope';

# Flash system image

<DocScope versions=">=3.5.0" products="RDK X5">

Flashing a system image means writing an Ubuntu system image to a microSD card to provide a runtime environment for the development board.

</DocScope>

<DocScope versions=">=3.5.0" products="RDK X5 Module">

Flashing a system image means writing an Ubuntu system image to a microSD card or eMMC to provide a runtime environment for the development board.

</DocScope>

:::warning Important

- Do not hot-plug any devices other than USB, HDMI, and Ethernet cables.
- The **Power** port is for power only. The **QuickLink** port connects the board to a PC for flashing.
- Use a branded USB Type-C power cable. A poor-quality cable may cause power anomalies and unexpected system shutdowns.
- The development board is powered via the **Power** port. Use a power adapter that supports **5V/5A**. Do not power the board from a computer USB port, as insufficient power may cause unexpected shutdowns, repeated reboots, and other issues.

<DocScope versions=">=3.5.0" products="RDK X5">

- For additional power options, see [PoE power supply](../../07_Advanced_development/01_hardware_development/rdk_x5/POE.md).

</DocScope>

:::

## Boot media

<DocScope versions=">=3.5.0" products="RDK X5">

The RDK X5 uses a microSD card as the system boot medium. During flashing, the system is written to the SD card.

- Prepare a microSD card with at least 16 GB of capacity to meet the storage requirements of the Ubuntu system and application software.
- SD card reader.

</DocScope>

<DocScope versions=">=3.5.0" products="RDK X5 Module">

The RDK X5 Module has onboard eMMC and supports both microSD cards and eMMC as system boot media. During flashing, you can choose to write the system to the microSD card or eMMC.

- Prepare a microSD card with at least 16 GB of capacity to meet the storage requirements of the Ubuntu system and application software.
- SD card reader.

</DocScope>

## Download the image

1. [Click here](https://archive.d-robotics.cc/downloads/os_images/rdk_x5/) to go to the RDK X5 image download directory and select an image version.

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/x5_os_download.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

2. Enter the selected version directory, for example `rdk_os_3.5.0-2026-4-9/`, and click the image file name to download it. The directory contains the following files:

    | File | Size | Description |
    | --- | --- | --- |
    | `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img.xz` | about 2.77 GB | Desktop version system image |
    | `rdk-x5-ubuntu22-preinstalled-server-3.5.0-arm64.img.xz` | about 2.23 GB | Server version system image |
    | `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img.xz.md5sum` | about 90 bytes | MD5 checksum file for the desktop image |
    | `rdk-x5-ubuntu22-preinstalled-server-3.5.0-arm64.img.xz.md5sum` | about 89 bytes | MD5 checksum file for the server image |

    :::warning Do not flash the `.md5sum` file

    The `.img.xz.md5sum` files are small text files containing checksums. They are not system images and cannot be flashed. Select only the `.img.xz` file.

    :::

    :::info Image types

    <DocScope versions="&lt;= 3.5.0" products="RDK-X5">

    RDK X5 / RDK X5 Module provides Ubuntu 22.04 system images, supporting both a headless Server version and a Desktop version with a GUI:

    </DocScope>

    <DocScope versions="&gt;= 3.6.0" products="RDK-X5">

    RDK X5 / RDK X5 Module provides Ubuntu 24.04 system images, supporting both a headless Server version and a Desktop version with a GUI:

    </DocScope>

    - **desktop version**: Ubuntu system with a desktop, supports external display and mouse operation.
    - **server version**: Headless Ubuntu system, accessible via serial console or remote network connection.

    <DocScope versions="&gt;=3.5.0" products="RDK X5 Module">

    The RDK X5 Module ships with a test system image pre-installed. To ensure you are using the latest version, it is recommended to flash the latest system image. The RDK X5 Module can only use version 3.2.0 and later.

    </DocScope>

    :::

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/x5_os_download_type.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

3. After downloading, extract the `.img.xz` file to get the `.img` file. For example: `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img`. 
   
   - When using XBurn, you must extract the `.img` file. 
   - When using RDK Studio or Rufus, you can select the compressed `.img.xz` file directly.

## Flashing steps

Choose one of the three tools below to complete the flashing.

### Use RDK Studio

RDK Studio supports Windows and Mac. You can select and download the image online, or download it manually and import it locally. The SD card is flashed through a card reader connected to the PC.

1. [Click here to download](https://developer.d-robotics.cc/rdkstudio) RDK Studio.

2. After installation, open RDK Studio, select the corresponding device model, and follow the wizard to complete the flashing. For detailed steps, see [Log in to RDK Studio and flash the system](https://developer.d-robotics.cc/rdk_studio_doc/en/category/2-quick-start).

### Use Rufus

Rufus is a free, open-source tool for Windows. It supports both solo microSD card flashing and in-board microSD card flashing.

:::warning Back up your data first

Flashing overwrites the entire target card or drive. Back up any data on the microSD card before you start. If you cannot confirm that the selected device is the target microSD card, stop and check the device again.

:::

1. [Click here](https://rufus.ie/en/) to go to the Rufus official website and select the tool version for your platform.

2. Double-click the downloaded `.exe` file to open Rufus.

#### Solo microSD card flashing {#solo}

Solo microSD card flashing means removing the SD card from the development board and flashing it through a card reader connected to the PC.

1. Insert the SD card into the card reader, then plug the reader into the PC.

2. Open Rufus. The microSD card is automatically detected in the **Device** dropdown.

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/en/x5/rufus_x5_install_finish-en.png"
          alt="Rufus device detection"
          style={{ width: '50%', height: 'auto', align:'center'}}
    />

3. Check the **Device** entry before flashing: confirm the drive letter and capacity match your microSD card (for example, `E: [64 GB]`). If you are not sure which device is the microSD card, unplug other removable drives or stop here.

4. Click **SELECT** and choose the extracted `.img` file as the image to flash.

5. Keep the other parameters at their defaults and click **START**. Wait for the flashing to complete.

6. After flashing is complete, close Rufus and remove the storage card, then go to [Boot verification](#boot-verification).

#### In-board microSD card flashing

In-board microSD card flashing means the SD card is inserted in the board's card slot. The board is connected to the PC via USB, and the SD card is mapped as a USB drive for Rufus to write to.

1. Open Rufus.

2. Insert the SD card into the development board. Connect the USB Type-C port to the PC. Press and hold the Sleep button, then power on the board. Watch the Rufus **Device** dropdown, and release the button once the microSD card appears.

    <DocScope versions=">=3.5.0" products="RDK X5">
    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/en/x5/sleep_key.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />
    </DocScope>

    <DocScope versions=">=3.5.0" products="RDK X5 Module">
    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5_module/os_insatll_hardware_connection.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />
    </DocScope>

3. The remaining steps are the same as [Solo microSD card flashing](#solo). Complete the image flashing.

<DocScope versions=">=3.5.0" products="RDK X5 Module">

#### eMMC flashing

When no SD card is inserted, the development board is connected to the PC via USB, and the eMMC is mapped as a USB drive for Rufus to write to.

1. Open Rufus.

2. Without an SD card, connect the USB Type-C port to the PC. Press and hold the Sleep button, then power on the board. Watch the Rufus **Device** dropdown, and release the button once the corresponding drive letter appears. The onboard eMMC is mapped as a USB drive on the development board.

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5_module/os_insatll_hardware_connection.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

3. The remaining steps are the same as [Solo microSD card flashing](#solo). Complete the image flashing.

</DocScope>

### Use XBurn

XBurn can flash the Ubuntu system image to a microSD card. The image is written to the `sdcard` region. This is different from flashing miniboot firmware to the onboard NAND (`miniboot_flash` region).

1. Install drivers and dependencies before flashing, otherwise XBurn will not recognize the device. For details, see the environment setup links in [Upgrade miniboot](upgrade-miniboot#environment-setup).

2. Connect the **QuickLink** port and the debug serial port (Micro-USB) to the PC, and connect the **Power** port to a 5V/5A power adapter. For the connection diagram, see [Hardware connection](upgrade-miniboot#hardware-connection).

3. Open XBurn and set the following parameters:

    | Field | Value |
    | --- | --- |
    | Product type | `RDK X5` |
    | Connection type / Download mode | Same as for upgrading miniboot. See [Flashing parameters](upgrade-miniboot#flashing-parameters). |
    | Storage media | Fixed to `NAND`. The RDK X5 onboard storage is NAND; the microSD card is selected by region in the next step. |
    | Firmware type | `secure` |
    | Image directory | The folder extracted in [Download the image](#download-the-image), which contains `rdk-x5-ubuntu22-*.img` |

4. Expand **Advanced**, select **Region flashing**, and select `sdcard`. Do not select `miniboot_flash` unless you also want to upgrade the Bootloader. The image file name must match `rdk-x5-ubuntu22-*.img`; a `.img.xz` file or a `.md5sum` file will not be recognized.

5. Click **Start upgrade**. When prompted, unplug and replug the power. After powering on, wait for the flashing to complete.

6. After flashing is complete, disconnect the power, remove the microSD card if needed, and go to [Boot verification](#boot-verification).

<DocScope versions=">=3.5.0" products="RDK X5 Module">

For the RDK X5 Module, XBurn can also flash eMMC. When no SD card is inserted, select `X5` as the product type. The storage medium is fixed to `eMMC`. The connection type and download mode are the same as for flashing miniboot. For detailed steps, see [Upgrade miniboot](upgrade-miniboot#use-xburn).

</DocScope>

## Boot verification

After flashing, follow these steps for the first power-on:

1. Power off the board. Insert the flashed microSD card into the TF card slot on the bottom of the board, or make sure the eMMC has been flashed.
2. Connect the board to a monitor via HDMI (Desktop version), or connect the debug serial port to the PC (Server version). For the serial port settings, see the Server version step below.
3. Connect the **Power** port to a 5V/5A power adapter and power on the board. Do not power the board from a computer USB port.
4. Wait for the system to perform its default environment configuration on first boot, which takes about 45 seconds.
5. Check the boot result:

    - **Desktop version**: The Ubuntu system desktop appears on the monitor.
    - **Server version**: Open MobaXterm, click **Session** > **Serial**, select the serial port detected by the PC, set **Speed (bps)** to `115200` (RDK X5) or `921600` (RDK X5 Module), and click **OK**. The username login prompt indicates a successful boot.

<img
    src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/boot_system.png"
    style={{ width: '100%', height: 'auto', align:'center'}}
/>

:::tip LED indicator

<font color='Green'>Green LED</font> on: power is normal. <font color='Orange'>Orange LED</font> blinking: system boot is complete.

:::

If the development board shows no output for more than 2 minutes after power-on, the board has failed to boot normally. Connect a serial cable to debug the board, and see [Q7 in the FAQ](../../08_FAQ/01_hardware_and_system.md#q7-what-could-cause-the-board-to-fail-to-boot-show-nothing-on-power-up-or-keep-rebooting-how-to-troubleshoot) for troubleshooting.

## Next steps

After boot verification succeeds, continue based on how you use the board:

- **With a display**: once the desktop appears, see [Remote Login](../remote_login.md) to connect from your computer over SSH or VNC, or run the image classification example in [Image Classification Algorithm Example](../classification.md) directly on the board.
- **Without a display**: see [Remote Login](../remote_login.md) to log in over the serial console or SSH.

[Upgrade miniboot](./upgrade-miniboot.md) only when the board fails to boot normally. A board that boots normally does not need a firmware upgrade.

