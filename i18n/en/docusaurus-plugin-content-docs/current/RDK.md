---
sidebar_position: 1
---

# D-Robotics RDK Suite

```mdx-code-block
import DocScope from '@site/src/components/DocScope';
```

This document is the user manual for the D-Robotics RDK Suite X series. It provides developers with usage instructions and development guidance for products such as RDK X3 (Sunrise X3 Pi), RDK X3 Module (Sunrise X3 Module), RDK X5, RDK X5 Module (Sunrise X5 Module). The content covers hardware design, system customization, application development, algorithm toolchains, and more.

:::tip 💾 Download Resources Summary

For related download resources, please refer to: [Download Resources Summary](./01_Quick_start/download.md)

Includes system images, hardware materials, toolchains, and all download resources.

:::

<DocScope products="RDK-X5">

For details on how to use the suite, see [Set up your RDK X5](./01_Quick_start/system-burn/overview.md).

</DocScope>

<DocScope products="RDK-X3">

For details on how to use the suite, please refer to the [System Burning](/install_os) section.

</DocScope>

<DocScope products="RDK-X3">

:::info RDK X3 Note

- In this document, **RDK X3** refers to the 2.0 and 3.0 system versions. For users who still need the **Sunrise X3 Pi 1.0 system**, please refer to the following links:<br/>
    [Sunrise X3 Pi User Manual](https://developer-legacy.d-robotics.cc/api/v1/fileData/documents_pi/index.html)<br/>
    [Sunrise X3 Pi Ubuntu Images](https://archive.d-robotics.cc/downloads/os_images/), select images under the 1.x.x directory<br/>
    [Sunrise X3 Pi Resource Package](https://developer-legacy.d-robotics.cc/api/v1/static/fileData/X3%E6%B4%BE%E8%B5%84%E6%96%99%E5%8C%85_20220711175326.zip)<br/>

- **RDK X3 Module** comes with a pre-flashed test system image. To ensure you are using the latest system version, it is recommended to refer to this document to complete [the burning of the latest version of the system image](./01_Quick_start/install_os/rdk_x3_module/01_system_burn.md).

To check your system version, use the command `cat /etc/version`. For version 2.1.0 and above, you can use the `rdkos_info` command for detailed version information.

:::

</DocScope>

## Overview of D-Robotics RDK Suite

**D-Robotics Developer Kits** (RDK Suite) are developer kits based on D-Robotics intelligent chips. The hardware portfolio includes:

- RDK X3 (Sunrise X3 Pi)
- RDK X3 Module (Sunrise X3 Module)
- RDK X5
- RDK X5 Module (Sunrise X5 Module)


With the TogetheROS.Bot robot middleware, the RDK Suite helps developers quickly build robot prototypes for evaluation and validation.

This document details how to use the RDK Suite, including setting up the development environment, running sample tutorials, developing applications, and customizing system images. Regardless of the hardware you choose, the content here will provide a consistent user experience.

## Product Introduction

**RDK X3 (Sunrise X3 Pi)** is a full-featured development board with 5Tops edge inference performance. It offers flexible hardware expansion and connectivity options with a variety of sensors and extension components.

**RDK X3 Module (Sunrise X3 Module)** is a compact core module with the same specifications as RDK X3. Its size and interfaces are compatible with the Raspberry Pi CM4 module. With an expansion board, it provides efficient computing and communication capabilities for various applications.

**RDK X5** is a full-featured development board with 10Tops edge inference performance and an 8-core ARM A55 processor. It supports 2 MIPI Camera inputs and 4 USB3.0 ports, offering flexible hardware expansion and connectivity options.

**RDK X5 Module (Sunrise X5 Module)** integrates the D-Robotics Sunrise 5 intelligent computing chip along with key functional units such as PMIC, DDR, eMMC, QSPI NAND, and Wi-Fi/Bluetooth. It provides a 300-pin high-speed expansion interface to meet rapid deployment needs across various application scenarios.


![image-rdk-serials-en](https://rdk-doc.oss-cn-beijing.aliyuncs.com/doc/img/image-rdk-serials-en.jpg)

### Operating Temperature and Cooling Recommendations

#### Operating Temperature Range

- Recommended ambient temperature: **-20°C to 60°C**  
    Ensure the device operates within this range for stability and reliability.

#### Chip Thermal Characteristics

- Maximum chip junction temperature: **105°C**
- When the chip junction temperature exceeds **95°C**, the system will automatically throttle to reduce temperature, which may affect performance.

#### Cooling Design Recommendations

- **Development and Testing:** It is recommended to use heatsinks, RDK Case, and cooling fans for additional heat dissipation.
- **Productization:** Perform thorough thermal design evaluation and optimization based on the overall system environment to ensure the chip operates within a reasonable temperature range and avoid performance degradation or system issues due to overheating.

## Document Usage Guide

Below is an overview of the manual's structure to help users quickly understand and utilize the documentation for development and learning.

**1. Quick Start**  
Introduction to system installation and hardware interface usage to help users get started with the development board.

**2. System Configuration**  
Covers configuration steps and tips to ensure the system works properly and meets specific needs, including system upgrades, network, and Bluetooth configuration.

**3. Basic Application Development**  
Introduces pre-installed functional examples such as IO pin control, audio/video capture, and basic multimedia usage.

**4. Model Zoo**  
Introduces the RDK Model Zoo and how to quickly deploy heterogeneous models on the board.

**5. TogetheROS.Bot**  
Introduces the robot operating system for robot manufacturers and ecosystem developers, enabling efficient and convenient robot development for competitive intelligent robot products.

<DocScope products="RDK-X5">

**6. Application Development Guide**  
Includes the [AMR](./06_Application_case/amr.md) guide.

</DocScope>

<DocScope products="RDK-X3">

**6. Application Development Guide**  
Includes the [Line Following](./06_Application_case/line_follower.md) guide.

</DocScope>

**7. Advanced Development**  
Covers hardware development, system development, multimedia application development, and algorithm development, including hardware design, system configuration and compilation, multimedia usage and debugging, algorithm training, and quantization.

**8. FAQ**  
Answers common questions and issues users may encounter when using the developer kits, providing solutions and tips.

**9. Appendix**  
Provides commonly used commands in RDK OS, including RDK-specific commands for querying key system information.

**10. Release Notes**
It records the release information of the RDK OS, including the version number, release date, update content, etc., to help users understand the system updates and changes.





## Release Notes

For the full release history of each version, see [RDK X Series Release History](./10_Release_Note/01_release_note.md).
