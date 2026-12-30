---
sidebar_position: 2
title: "烧录系统镜像"
description: "使用 Rufus、RDK Studio 或 XBurn 将 Ubuntu 系统镜像写入 Micro SD 卡或 eMMC"
---

import DocScope from '@site/src/components/DocScope';

# 烧录系统镜像

<DocScope versions=">=3.5.0" products="RDK X5">

烧录系统镜像是指将 Ubuntu 系统镜像写入 Micro SD 卡，为开发板提供运行环境。

</DocScope>

<DocScope versions=">=3.5.0" products="RDK X5 Module">

烧录系统镜像是指将 Ubuntu 系统镜像写入 Micro SD 卡或 eMMC，为开发板提供运行环境。

</DocScope>

:::warning 注意事项

- 禁止带电时拔插除 USB、HDMI、网线之外的任何设备。
- **供电接口** 仅用于供电，**闪连接口** 用于连接电脑烧录。
- 选用正规品牌的 USB Type-C 口供电线，否则会出现供电异常，导致系统异常断电的问题。
- 开发板通过供电接口供电，需要使用支持 **5V/5A** 的电源适配器为开发板供电，不要使用电脑 USB 接口为开发板供电，否则会因供电不足造成开发板异常断电、反复重启等异常情况。

<DocScope versions=">=3.5.0" products="RDK X5">

- 更多供电方式参见 [PoE 供电使用](../../07_Advanced_development/01_hardware_development/rdk_x5/POE.md)。

</DocScope>

:::

## 启动介质

<DocScope versions=">=3.5.0" products="RDK X5">

RDK X5 采用 Micro SD 卡作为系统启动介质，烧录时将系统烧录进 SD 卡。

- 准备至少 16GB 容量的 Micro SD 卡，以便满足 Ubuntu 系统、应用功能软件对存储空间的需求。
- SD 读卡器。

</DocScope>

<DocScope versions=">=3.5.0" products="RDK X5 Module">

RDK X5 Module 板载 eMMC，支持 Micro SD 卡和 eMMC 作为系统启动介质，烧录时可选择将系统烧录进 Micro SD 卡或 eMMC。

- 准备至少 16GB 容量的 Micro SD 卡，以便满足 Ubuntu 系统、应用功能软件对存储空间的需求。
- SD 读卡器。

</DocScope>

## 下载镜像

1. [单击此处](https://archive.d-robotics.cc/downloads/os_images/rdk_x5/) 进入 RDK X5 镜像下载目录，选择镜像版本。

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/rdk_s/system-os.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

2. 进入所选版本目录，例如 `rdk_os_3.5.0-2026-4-9/`，单击镜像文件名下载。目录包含以下文件：

    | 文件 | 大小 | 说明 |
    | --- | --- | --- |
    | `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img.xz` | 约 2.77 GB | desktop 版本系统镜像 |
    | `rdk-x5-ubuntu22-preinstalled-server-3.5.0-arm64.img.xz` | 约 2.23 GB | server 版本系统镜像 |
    | `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img.xz.md5sum` | 约 90 字节 | desktop 镜像的 MD5 校验文件 |
    | `rdk-x5-ubuntu22-preinstalled-server-3.5.0-arm64.img.xz.md5sum` | 约 89 字节 | server 镜像的 MD5 校验文件 |

    :::warning 不要烧录 `.md5sum` 文件

    `.img.xz.md5sum` 是记录校验值的文本文件，不是系统镜像，无法用于烧录。请只选择 `.img.xz` 文件。

    :::

    :::info 镜像说明

    <DocScope versions="&lt;= 3.5.0" products="RDK-X5">

    RDK X5 / RDK X5 Module 提供 Ubuntu 22.04 系统镜像，支持无桌面 Server 版本系统和带有桌面的 desktop 版本系统：

    </DocScope>

    <DocScope versions="&gt;= 3.6.0" products="RDK-X5">

    RDK X5 / RDK X5 Module 提供 Ubuntu 24.04 系统镜像，支持无桌面 Server 版本系统和带有桌面的 desktop 版本系统：

    </DocScope>

    - **desktop 版本**：带有桌面的 Ubuntu 系统，可以外接屏幕、鼠标操作。
    - **server 版本**：无桌面的 Ubuntu 系统，可以通过串口、网络远程连接操作。

    <DocScope versions=">=3.5.0" products="RDK X5 Module">

    RDK X5 Module 出厂已经烧录测试版本系统镜像，为确保使用最新版本的系统，建议完成最新版本系统镜像的烧录。RDK X5 Module 只能使用 3.2.0 及其后续版本的系统。

    </DocScope>

    :::

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/x5_os_download_type.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

3. 下载完成后，解压 `.img.xz` 文件得到 `.img` 文件，例如 `rdk-x5-ubuntu22-preinstalled-desktop-3.5.0-arm64.img`。
   
   - 使用 XBurn 烧录时需解压为 `.img` 文件。
   - 使用 RDK Studio 或 Rufus 烧录可直接选择压缩的 `.img.xz` 文件。

## 烧录步骤

以下三种工具任选其一即可完成烧录。

### 使用 RDK Studio 烧录

RDK Studio 支持 Windows 和 Mac 系统，可在线选择镜像后下载，也可自行下载镜像后本地导入。SD 卡通过读卡器连接 PC 进行烧录。

1. [点此下载](https://developer.d-robotics.cc/rdkstudio) RDK Studio。

2. 安装后，打开 RDK Studio，选择对应设备型号，按向导完成烧录，详细步骤参见 [登录 RDK Studio 并烧录系统](https://developer.d-robotics.cc/rdk_studio_doc/category/2-quick-start)。

### 使用 Rufus 烧录

Rufus 是 Windows 平台的免费开源工具，支持 SD 卡单独烧录和 SD 卡在板烧录。

:::warning 先备份数据

烧录会覆盖目标存储卡或设备上的全部内容。开始前请先备份 Micro SD 卡上的数据。无法确认所选设备就是目标 Micro SD 卡时，请停止操作并重新核对。

:::

1. [单击此处](https://rufus.ie/zh/) 进入 Rufus 官网，根据使用平台选择工具版本。

2. 双击下载的 `.exe` 文件即可打开 Rufus。

#### SD 卡单独烧录 {#solo}

SD 卡单独烧录是指将 SD 卡从开发板取出，通过读卡器连接 PC 进行烧录。

1. 将 SD 卡插入读卡器，将读卡器插入 PC。

2. 打开 Rufus 工具，**设备** 下拉框中会自动识别到 Micro SD 卡。

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/rufus_start.png"
          alt="Rufus 设备识别"
          style={{ width: '50%', height: 'auto', align:'center'}}
    />

3. 烧录前核对 **设备** 项：确认盘符和容量与目标 Micro SD 卡一致（例如 `E: [64 GB]`）。不确定哪一个是目标 Micro SD 卡时，先拔掉其他移动存储设备或停止操作。

4. 单击 **选择** 按钮，选择解压出来的 `.img` 文件作为烧录镜像。

5. 其他参数保持默认，单击 **开始** 按钮，等待烧录完成。

6. 烧录完成后，关闭 Rufus 并取出存储卡，然后转到 [启动验证](#启动验证)。

#### SD 卡在板烧录

SD 卡在板烧录是指 SD 卡插在开发板卡槽内，开发板通过 USB 连接 PC，将 SD 卡映射为 U 盘后由 Rufus 写入。

1. 打开 Rufus 工具。

2. SD 卡插入开发板，USB Type-C 接到 PC 端，按住 Sleep 按键不放，给开发板上电，观察 Rufus **设备** 下拉框，直到出现 Micro SD 卡后松开按键。

    <DocScope versions=">=3.5.0" products="RDK X5">
    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/sleep_key.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />
    </DocScope>

    <DocScope versions=">=3.5.0" products="RDK X5 Module">
    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5_module/os_insatll_hardware_connection.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />
    </DocScope>

3. 其余步骤与 [SD 卡单独烧录](#solo) 一致，完成镜像烧录。

<DocScope versions=">=3.5.0" products="RDK X5 Module">

#### eMMC 烧录

SD 卡不在板时，开发板通过 USB 连接 PC，eMMC 会被映射为 U 盘，可使用 Rufus 写入。

1. 打开 Rufus 工具。

2. SD 卡不在板时，USB Type-C 接到 PC 端，按住 Sleep 按键不放，给开发板上电，观察 Rufus **设备** 下拉框，直到出现对应盘符后松开按键。开发板自带的 eMMC 会被映射成 U 盘。

    <img
          src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5_module/os_insatll_hardware_connection.png"
          style={{ width: '100%', height: 'auto', align:'center'}}
    />

3. 其余步骤与 [SD 卡单独烧录](#solo) 一致，完成镜像烧录。

</DocScope>

### 使用 XBurn 烧录

XBurn 可以将 Ubuntu 系统镜像烧录到 Micro SD 卡，写入的是 `sdcard` 区域。这与将 miniboot 固件烧录到板载 NAND（`miniboot_flash` 区域）不同。

1. 烧录前先安装驱动与依赖，否则 XBurn 无法识别设备。详见 [升级 miniboot](upgrade-miniboot#环境准备) 中的环境准备链接。

2. 将 **闪连接口** 和调试串口（Micro-USB）连接 PC，将 **供电接口** 连接 5V/5A 电源适配器。接线图见 [硬件连接](upgrade-miniboot#硬件连接)。

3. 打开 XBurn，按以下参数配置：

    | 字段 | 取值 |
    | --- | --- |
    | 产品类型 | `RDK X5` |
    | 连接类型 / 下载模式 | 与升级 miniboot 相同，见 [烧录参数](upgrade-miniboot#烧录参数) |
    | 存储介质 | 固定为 `NAND`。RDK X5 板载存储为 NAND，Micro SD 卡在下一步按区域选择 |
    | 固件类型 | `secure` |
    | 镜像所在目录 | [下载镜像](#下载镜像) 中解压得到的文件夹，其中包含 `rdk-x5-ubuntu22-*.img` |

4. 展开 **高级配置**，勾选 **烧录指定区域**，选择 `sdcard`。除非同时要升级 Bootloader，否则不要选择 `miniboot_flash`。镜像文件名需匹配 `rdk-x5-ubuntu22-*.img`，`.img.xz` 文件和 `.md5sum` 文件不会被识别。

5. 单击 **开始升级**，看到提示后插拔电源。上电后等待烧录完成。

6. 烧录完成后断开电源，按需取出 Micro SD 卡，然后转到 [启动验证](#启动验证)。

<DocScope versions=">=3.5.0" products="RDK X5 Module">

RDK X5 Module 还可使用 XBurn 烧录 eMMC。SD 卡不在板时，产品类型选 `X5`，存储介质固定为 `eMMC`，连接类型和下载模式与烧录 miniboot 一致，详细步骤见 [升级 miniboot](upgrade-miniboot#使用-xburn-烧录)。

</DocScope>

## 启动验证

烧录完成后，按以下步骤完成首次上电：

1. 开发板断电。将烧录好的 Micro SD 卡插入开发板的 TF 卡槽（位于开发板背面），或确认 eMMC 已完成烧录。
2. Desktop 版本通过 HDMI 连接显示器；Server 版本将调试串口连接 PC，串口参数见下方 Server 版本步骤。
3. 将 **供电接口** 连接 5V/5A 电源适配器并给开发板上电。不要使用电脑 USB 接口为开发板供电。
4. 等待系统完成首次启动的默认环境配置，整个过程持续 45 秒左右。
5. 检查启动结果：

    - **Desktop 版本**：显示器出现 Ubuntu 系统桌面即启动成功。
    - **Server 版本**：打开 MobaXterm，单击 **Session** > **Serial**，选择 PC 识别到的串口号，**Speed (bps)** 选 `115200`（RDK X5）或 `921600`（RDK X5 Module），单击 **OK**，出现用户名登录界面即启动成功。

<img
    src="https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/01_Quick_start/image/install_os/install_os_260408/zh/x5/boot_system.png"
    style={{ width: '100%', height: 'auto', align:'center'}}
/>

:::tip 指示灯说明

<font color='Green'>绿色灯</font> 点亮表示供电正常，<font color='Orange'>橙色灯</font> 闪烁表示系统启动完成。

:::

如果开发板上电后 2 分钟以上没有显示输出，说明开发板启动异常，需要通过串口线进行调试，排查方法见 [常见问题 Q7](../../08_FAQ/01_hardware_and_system.md#q7-开发板启动异常上电后无任何显示或反复重启可能是什么原因如何排查)。

## 下一步

启动验证通过后，按使用方式继续：

- **有显示器**：进入桌面后，参考 [远程登录](../remote_login.md) 用 SSH 或 VNC 从电脑连接开发板，或直接在板上运行 [算法体验](../classification.md) 中的图像分类示例。
- **无显示器**：参考 [远程登录](../remote_login.md) 通过串口或 SSH 登录开发板。

只有开发板无法正常启动时才需要 [升级 miniboot](./upgrade-miniboot.md)。正常启动的开发板不必升级固件。

