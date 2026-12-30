---
sidebar_position: 0
---

# D-Robotics RDK 套件

```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```

本文档为 D-Robotics RDK 套件 X 系列的用户手册，为开发者提供关于 RDK X3（旭日 X3 派）、RDK X3 Module（旭日 X3 模组）、RDK X5 、RDK X5 Module（旭日 X5 模组）

:::tip 💾 下载资源汇总

相关下载资源请参考：[下载资源汇总](./01_Quick_start/download.md)

包含系统镜像、硬件资料、工具链等全部下载资源。

:::

<DocScope products="RDK-X5">

欢迎用户使用，具体方法请参考 [烧录概述](./01_Quick_start/system-burn/overview.md) 章节。

</DocScope>

<DocScope products="RDK-X3">

欢迎用户使用，具体方法请参考 [系统烧录](/install_os) 章节。

</DocScope>

<DocScope products="RDK-X3">

:::info 注意

- 本文档中**RDK X3**均使用 3.0 & 2.0 版本 Ubuntu 操作系统，对于仍需使用**旭日 X3 派 1.0 版本系统**的用户，可从下述链接中获取资料：<br/>
     [旭日 X3 派用户手册](https://developer-legacy.d-robotics.cc/api/v1/fileData/documents_pi/index.html)<br/>
     [旭日 X3 派 Ubuntu 镜像](https://archive.d-robotics.cc/downloads/os_images/)，选择 1.x.x 版本目录下的镜像<br/>
     [旭日 X3 派资料包](https://developer-legacy.d-robotics.cc/api/v1/static/fileData/X3%E6%B4%BE%E8%B5%84%E6%96%99%E5%8C%85_20220711175326.zip)<br/>

-  **RDK X3 Module**出厂已经烧录测试版本系统镜像，为确保使用最新版本的系统，建议参考本文档完成 [系统烧录](./01_Quick_start/install_os/rdk_x3_module/01_system_burn.md) 章节。

用户如需确认系统版本号，可通过该命令查询 `cat /etc/version`, 2.1.0 及以上版本可以通过 `rdkos_info` 命令查看具体的版本信息。
:::

</DocScope>

## D-Robotics RDK 套件概述

**D-Robotics Developer Kits**，简称 RDK 套件，是基于 D-Robotics 智能芯片打造的机器人开发者套件，套件涵盖以下硬件产品：

- RDK X3（旭日 X3 派）
- RDK X3 Module（旭日 X3 模组）
- RDK X5
- RDK X5 Module（旭日 X5 模组）

搭配 TogetheROS.Bot 机器人中间件，RDK 套件可以帮助开发者快速搭建机器人原型，开展评测和验证工作。

本文将详细说明 RDK X 系列套件的使用方法，包括开发环境搭建、示例教程的运行、应用程序的开发、系统镜像的定制等方面内容。无论您选择使用哪种硬件，本文所介绍的内容都将为您提供一致的使用体验。

## 产品介绍

**RDK X3（旭日 X3 派）** 是一款全功能开发板，具有 5Tops 端侧推理算力。通过搭配丰富的传感器和扩展组件，为开发者提供了灵活的硬件扩展和连接选项。

**RDK X3 Module（旭日 X3 模组）** 是一款紧凑型核心模组，与 RDK X3 保持了同等规格，尺寸和接口兼容树莓派 CM4 模组。通过搭配扩展板，可以为各种应用场景提供高效的计算和通信能力。

**RDK X5** 是一款全功能开发板，具有 10Tops 端侧推理算力与 8 核 ARM A55 处理能力，支持 2 路 MIPI Camera 接入，4 路 USB3.0 接口。通过搭配丰富的传感器和扩展组件，为开发者提供了灵活的硬件扩展和连接选项。

**RDK X5 Module（旭日 X5 模组）** 集成了 D-Robotics Sunrise 5 智能计算芯片及 PMIC、DDR、eMMC、QSPI NAND、Wi-Fi/蓝牙等核心功能单元，可以提供 300 针高速扩展接口，满足各类应用场景的快速部署需求。

![image-rdk-serials](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/image-rdk-serials1.jpg)

### 工作温度与散热建议

#### 工作温度范围

- 推荐环境温度：**-20°C 至 60°C**  
     请确保设备在此温度范围内运行，以保障其稳定性和可靠性。

#### 芯片热特性

- 芯片最高结温：**105°C**
- 当芯片结温超过 **95°C** 时，系统将自动启动降频机制以降低温度，可能会影响性能表现。

#### 散热设计建议

- **开发与测试阶段**：建议配备散热片、RDK Case 及散热风扇等辅助散热措施。
- **产品化阶段**：请根据整机热环境进行充分的热设计评估与优化，确保芯片在各种使用场景下的工作温度处于合理范围，避免因过热导致性能下降或系统异常。


## 文档使用指引

下面将对用户手册的整体内容划分进行介绍，帮助用户快速了解文档的结构和内容，以便更好地利用文档进行开发、学习工作。

**一、快速开始**  
介绍系统安装，硬件接口使用的入门说明，帮助用户快速上手使用开发板。  

**二、系统配置**  
介绍一系列配置步骤和技巧，以确保系统能够正常工作并满足特定的需求，引导用户进行系统的配置，包括系统升级、网络、蓝牙的配置。  

**三、基础应用开发**  
介绍系统中预装的功能示例，如 IO 管脚控制、音视频采集，多媒体初步使用等。  

**四、算法应用开发**  
介绍 Python 和 C++两种语言版本的算法简易接口的使用方法，此接口简单易用，方便用户快速上手，基于更底层的推理接口进行了封装，并提供基础的使用示例。  

**五、机器人应用开发**  
向机器人厂商和生态开发者推出的机器人操作系统，旨在释放机器人场景的智能潜能，助力生态开发者和商业客户能够高效、便捷的进行机器人开发，打造具有竞争力的智能机器人产品。

<DocScope products="RDK-X5">

**六、应用开发指南**  
包含 [AMR 开发指南](./06_Application_case/amr.md)。

</DocScope>

<DocScope products="RDK-X3">

**六、应用开发指南**  
包含 [深度学习巡线小车](./06_Application_case/line_follower.md)。

</DocScope>

**七、进阶开发**  
完整的介绍了硬件开发、系统开发、多媒体应用开发以及算法开发指南，涵盖了硬件设计，系统配置编译，多媒体使用与调试，算法训练与量化上板的开发流程，接口功能丰富，可以实现复杂、灵活的功能需求。

**八、常见问题**  
本章节回答了用户在使用开发者套件过程中可能遇到的常见问题和疑惑。它提供了解决方案和技巧，帮助用户解决常见问题并顺利进行开发工作。

**九、附录**  
本章节提供 RDK OS 中常用的命令用法，其中 RDK 专属命令可以帮助用户获取、查询系统的一些关键信息。

**十、版本发布记录**
记录了 RDK OS 的版本发布信息，包括版本号、发布日期、更新内容等，帮助用户了解系统的更新和变更。

## 生态项目对接支持

针对基于 RDK 平台的产品开发、行业落地或批量部署项目，地瓜机器人设立 **“D-Robotics 生态项目对接中心”** 作为统一协同入口。

当您涉及以下场景时，建议通过该入口提交项目信息：

- 产品化或量产规划  
- 系统架构评估与方案确认  
- 模块适配与性能优化支持  
- 商业项目联合开发  
- 批量采购前的技术确认  

提交后，我们将根据项目阶段进行分级响应，包括：

1. 技术需求评估  
2. 方案对接与架构建议  
3. 模块 Owner 协同支持  
4. 问题闭环跟踪  
5. 产品路线协同沟通（如涉及）  

项目对接入口：
[D-Robotics 生态项目对接交流](https://horizonrobotics.feishu.cn/share/base/form/shrcnpxBa3PjdjFmtxZS3tBXw0e)

:::note 说明
本入口适用于明确的项目或商业落地需求。  
日常技术问题建议优先通过社区问答或 FAQ 章节解决。
:::




## 版本发布记录

各版本的完整更新说明请参见 [RDK X 系列历史发布](./10_Release_Note/01_release_note.md)。
