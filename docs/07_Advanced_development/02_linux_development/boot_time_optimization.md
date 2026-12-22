---
sidebar_position: 7
sidebar_versions: ">= 3.6.0"
sidebar_products: "RDK X5, RDK X5 Module"
---

# 7.2.7 系统启动时间优化
## 概述

RDK X5 / RDK X5 Module 上电后需要等待约半分多钟才能进入桌面。本文整理了一套经过验证的启动优化手段，覆盖服务裁剪、内核启动参数、内核镜像压缩、U-Boot 配置、显示链路与 I/O 五个方面。完成本文各项优化后，上电到进入桌面的时间可明显缩短，优化前后的具体耗时见文末。

## 优化手段总览

| 序号 | 优化手段 | 作用 | 风险 | 章节 | 是否需要编译 |
|---|---|---|---|---|---|
| 1 | 关闭开机 APT 源切换服务 | 消除开机后的无上限网络等待 | 中 | 3.1 | 否 |
| 2 | 跳过键盘与控制台配置 | 释放启动关键路径的等待 | 低 | 3.2 | 否 |
| 3 | 禁用蓝牙管理后台服务 | 减少启动期资源占用 | 低 | 3.3 | 否 |
| 4 | 禁用 dnsmasq | 消除启动失败服务的超时等待 | 低 | 3.4 | 否 |
| 5 | 禁用其他后台服务 | 减少启动期资源占用 | 低 | 3.5 | 否 |
| 6 | 修正 miniboot 更新服务的退出码判定 | 消除启动 FAILED 报错 | 零 | 3.6 | 否 |
| 7 | 禁用时间同步服务 | 减少并行占用 | 中 | 3.7 | 否 |
| 8 | 精简内核启动参数 | 消除串口打印对内核启动的阻塞 | 低 | 4 | 否 |
| 9 | 内核镜像 LZ4 压缩启动 | 内核镜像与加载时间约减半 | 低 | 5 | 否 |
| 10 | U-Boot bootdelay 置 0 | 消除 1s 启动等待窗口 | 低 | 6.1 | 是（U-Boot） |
| 11 | U-Boot 静默控制台 | 消除固件阶段串口打印阻塞 | 低 | 6.2 | 是（U-Boot） |
| 12 | U-Boot 编译级别改 -Os | 缩小体积、提升执行效率 | 低 | 6.3 | 是（U-Boot） |
| 13 | 内核禁用 CoreSight/ETM | 减少初始化开销与日志 | 低 | 7 | 是（内核） |
| 14 | 内核禁用 KALLSYMS_ALL 与 DEBUG_INFO | 内核镜像减小约 0.93MB | 低 | 7 | 是（内核） |
| 15 | 显示驱动模块加载前置 | 显示设备提前约 2s 就绪 | 低 | 8.1 | 否 |
| 16 | lightdm 等待显示设备就绪 | 修复自动登录失效的竞态 | 低 | 8.2 | 否 |
| 17 | NetworkManager 启动解耦 | lightdm 不再等待网络服务 | 低 | 8.3 | 否 |
| 18 | fstrim 禁用 | 消除 SD 卡上的无效 TRIM 开销 | 低 | 9.1 | 否 |
| 19 | 日志易失化与错误上报禁用 | 减少启动期写盘 | 低 | 9.2 | 否 |

注意：禁用类手段（序号 1、3~7、18、19）会失去对应功能，逐项代价见各章风险点，执行前请确认不依赖该功能。

## 服务裁剪

本章操作均在板端执行，无需编译。

### 关闭开机 APT 源切换服务

现状：hobot-switch-aptsource 服务等待网络在线后切换 APT 源，网络未就绪时等待无上限，导致开机后 systemd 长时间不报告启动完成，阻塞开机后 1 分钟内的网络与包管理操作。

检查方法：

```bash
systemctl is-enabled hobot-switch-aptsource.service
```

操作步骤：

```bash
systemctl disable --now hobot-switch-aptsource.service
ln -sfn /dev/null /etc/systemd/system/hobot-switch-aptsource.service
systemctl daemon-reload
```

验证：开机约 30 秒后执行 systemd-analyze，输出不再出现 Bootup is not yet finished。

风险点：APT 源不再随网络环境自动切换，需要时手动修改 /etc/apt/sources.list。

回退方法：

```bash
rm -f /etc/systemd/system/hobot-switch-aptsource.service
systemctl enable --now hobot-switch-aptsource.service
```

### 跳过键盘与控制台配置

现状：keyboard-setup 加载键盘布局映射文件、console-setup 配置控制台字体，两者占用启动关键路径约 10 秒，而图形桌面并不依赖它们。

操作步骤：

```bash
mkdir -p /etc/systemd/system/keyboard-setup.service.d /etc/systemd/system/console-setup.service.d
cat > /etc/systemd/system/keyboard-setup.service.d/override.conf << 'EOF'
[Service]
ExecStart=
ExecStart=/bin/true
EOF
cat > /etc/systemd/system/console-setup.service.d/override.conf << 'EOF'
[Service]
ExecStart=
ExecStart=/bin/true
EOF
systemctl daemon-reload
systemctl restart keyboard-setup console-setup
```

验证：

```bash
systemctl is-active keyboard-setup console-setup
# 输出 active (exited) 表示两单元已变为瞬时空操作
```

风险点：物理键盘在 TTY 字符终端下可能回落为默认英文布局，图形桌面不受影响。

回退方法：

```bash
rm -rf /etc/systemd/system/keyboard-setup.service.d /etc/systemd/system/console-setup.service.d
systemctl daemon-reload
```

### 禁用蓝牙管理后台服务

现状：blueman-mechanism 是蓝牙图形管理工具的后台服务，启动期占用资源。

操作步骤：

```bash
systemctl disable --now blueman-mechanism.service
ln -sfn /dev/null /etc/systemd/system/blueman-mechanism.service
```

验证：

```bash
systemctl is-enabled blueman-mechanism.service; systemctl is-active blueman-mechanism.service
# 输出 disabled 与 inactive
```

风险点：桌面蓝牙管理 GUI 不可用，bluetoothctl 命令行与蓝牙硬件不受影响；桌面日志会出现 blueman 相关报错，属预期。

回退方法：

```bash
rm -f /etc/systemd/system/blueman-mechanism.service
systemctl enable --now blueman-mechanism.service
```

### 禁用 dnsmasq

现状：该服务在部分镜像上每次启动必然失败并等待超时。

检查方法：

```bash
systemctl is-enabled dnsmasq.service 2>&1
```

输出 not-found 表示系统未包含该服务，跳过本项。

操作步骤：

```bash
systemctl disable --now dnsmasq.service
```

风险点：板子作 WiFi 热点（AP 模式）时 DHCP 失效；作为客户端连接 WiFi 不受影响。

回退方法：

```bash
systemctl enable --now dnsmasq.service
```

### 禁用其他后台服务

各服务风险点：

| 服务 | 风险点 |
|---|---|
| rpcbind.service | 无法使用 NFS 网络挂载 |
| sysstat.service | 无法用 sar/iostat 收集历史数据 |
| e2scrub_reap.service | 失去 ext4 定期维护检查 |
| networking.service | 无（已由 NetworkManager 接管） |
| ua-reboot-cmds.service | 无（不使用 Ubuntu Pro） |
| ubuntu-advantage.service | 无（同上） |
| tftpd-hpa.service | 板子不能再作 TFTP 服务端 |

操作步骤：

```bash
systemctl disable --now rpcbind.service sysstat.service e2scrub_reap.service networking.service
systemctl disable --now ua-reboot-cmds.service ubuntu-advantage.service
systemctl disable --now tftpd-hpa.service 2>/dev/null || update-rc.d tftpd-hpa disable
for u in rpcbind sysstat e2scrub_reap networking ua-reboot-cmds ubuntu-advantage tftpd-hpa; do ln -sfn /dev/null /etc/systemd/system/$u.service; done
systemctl daemon-reload
```

验证：

```bash
for u in rpcbind sysstat e2scrub_reap networking tftpd-hpa; do systemctl is-enabled $u.service; done
# 输出全部为 disabled 或 masked
```

回退方法：

```bash
for u in rpcbind sysstat e2scrub_reap networking ua-reboot-cmds ubuntu-advantage tftpd-hpa; do rm -f /etc/systemd/system/$u.service; done
systemctl daemon-reload
systemctl enable --now rpcbind.service sysstat.service e2scrub_reap.service networking.service
systemctl enable --now ua-reboot-cmds.service ubuntu-advantage.service
systemctl enable tftpd-hpa.service 2>/dev/null || update-rc.d tftpd-hpa enable
```

### 修正 miniboot 更新服务的退出码判定

现状：rdk-miniboot-update -a 在“当前版本正常、无需更新”时返回退出码 1，systemd 将其判为服务失败，每次启动显示红色 FAILED。

操作步骤：

```bash
mkdir -p /etc/systemd/system/auto_update_miniboot.service.d
cat > /etc/systemd/system/auto_update_miniboot.service.d/override.conf << 'EOF'
[Service]
SuccessExitStatus=1
EOF
systemctl daemon-reload
systemctl show auto_update_miniboot -p SuccessExitStatus
```

验证：下次启动不再出现该项的红色 FAILED。

风险点：无（仅改变 systemd 对退出码的判定）。

回退方法：

```bash
rm /etc/systemd/system/auto_update_miniboot.service.d/override.conf
systemctl daemon-reload
```

### 禁用时间同步服务

说明：不同镜像的时间同步服务为 ntp.service 或 chrony.service，按检查结果禁用实际存在的那个。

检查方法：

```bash
systemctl is-enabled ntp.service chrony.service 2>&1
```

操作步骤：

```bash
systemctl disable --now ntp.service
systemctl disable --now chrony.service
ln -sfn /dev/null /etc/systemd/system/chrony.service
systemctl daemon-reload
```

验证：对应服务输出 inactive。

风险点：RDK X5 / RDK X5 Module 无电池 RTC，断电后时间归零；禁用后时间不再自动同步，影响 HTTPS 证书校验、日志时间戳与定时任务。联网后手动同步一次：

```bash
timedatectl set-ntp true
```

回退方法：

```bash
rm -f /etc/systemd/system/chrony.service
systemctl enable --now chrony.service
systemctl enable --now ntp.service
```

## 精简内核启动参数

现状：未加 quiet 时，内核将数百行初始化日志实时输出到串口 ttyS0（RDK X5 为 115200 bps，RDK X5 Module 为 921600 bps）。按每字符 10 bit 折算约 11520 字节/s，约 400 行 × 80 字符 ≈ 32000 字符，纯输出耗时约 2.8 s；串口 FIFO 仅 16~64 字节，缓冲区满时 CPU 阻塞等待发送完成。

检查方法：

```bash
grep -c "quiet loglevel=3" /boot/boot.cmd
```

输出 ≥1 为已生效，跳过本项。

操作步骤：

```bash
# 第 1 步：备份
cp /boot/boot.cmd /boot/boot.cmd.bak
cp /boot/boot.scr /boot/boot.scr.bak

# 第 2 步：修改 bootargs（在 ${console_args} 之后插入 quiet 与 loglevel=3）
sed -i 's/setenv bootargs "${console_args} ${rootfs_args}/setenv bootargs "${console_args} quiet loglevel=3 ${rootfs_args}/' /boot/boot.cmd

# 第 3 步：验证修改内容
grep "setenv bootargs" /boot/boot.cmd

# 第 4 步：重新编译 boot.scr（U-Boot 只读取 boot.scr，镜像已内置 mkimage）
cd /boot && mkimage -C none -A arm -T script -d boot.cmd boot.scr

# 第 5 步：落盘并重启
sync
reboot
```

验证：重启后 cat /proc/cmdline 应包含 quiet loglevel=3，systemd-analyze 的 kernel 段降至 1~2 s。

风险点：①内核启动期的警告与信息日志不再实时输出到串口，调试时改用 dmesg；②boot.scr 编译错误会导致启动失败，务必保留备份文件。

回退方法：

```bash
cp /boot/boot.cmd.bak /boot/boot.cmd
cp /boot/boot.scr.bak /boot/boot.scr
sync
reboot
```

## 内核镜像 LZ4 压缩启动

机制：镜像 boot.cmd（/boot/boot.cmd 第 11~18 行）内置探测逻辑：启动时检测 /boot 下是否存在 Image.lz4，存在则走 U-Boot 解压路径（未压缩内核约 22.5 MB，LZ4 压缩后 13.8 MB，加载时间约减半）；不存在则回退未压缩 Image。

检查方法（两项都满足则已生效，跳过本项）：

```bash
grep -c "Image.lz4" /boot/boot.cmd        # ≥1 为探测块在位
ls -lh /boot/Image.lz4 2>/dev/null        # 存在为压缩文件已就位
```

操作步骤（探测块在位、仅缺压缩文件时）：

```bash
# 第 1 步：在宿主机（Linux 电脑）生成压缩文件（宿主机需安装 lz4：apt install lz4）
scp root@<板卡IP>:/boot/Image .
lz4 -1 -f Image Image.lz4

# 第 2 步：传回板子
scp Image.lz4 root@<板卡IP>:/boot/

# 第 3 步：落盘并重启
ssh root@<板卡IP> "sync"
# 板端重启
```

验证：串口日志出现 Found ... Image.lz4, using compressed kernel 即为生效。

风险点：解压目标地址取值越界会导致启动循环；现行镜像内置正确地址，仅旧版 boot.cmd 手工修改时需注意。

回退方法：

```bash
rm /boot/Image.lz4 && reboot   # 探测块自动回退未压缩 Image
```

旧版 boot.cmd 无探测块时，需要先在 if test "`${soc}`" = "x5" 分支中插入以下内容并重新编译 boot.scr：

```bash
if test -e ${devtype} ${devnum}:${devplist} ${prefix}Image.lz4; then
    echo "Found ${prefix}Image.lz4, using compressed kernel"
    setenv imagefile "Image.lz4";
    setenv kernel_comp_addr_r 0x88000000;
    setenv kernel_comp_size 0x4000000;
else
    echo "${prefix}Image.lz4 not found, using default Image"
fi
```

地址说明：kernel_comp_addr_r=0x88000000 必须位于 [0x88000000, 0x90000000] 区间内，0x91000000 为历史错误值，超区会导致启动循环。

## U-Boot 优化

### bootdelay 置 0

现状：U-Boot 启动时有 1 s 等待窗口（串口提示 Hit SPACE key to stop autoboot）。

检查方法：串口观察启动过程，出现该提示并等待约 1 s 时执行本项；无等待窗口则跳过。

操作步骤：

```bash
# 第 1 步：备份
cd <SDK源码目录>/source/bootloader/uboot
cp include/configs/x5.h include/configs/x5.h.bak

# 第 2 步：修改。该文件有两处 bootdelay：CONFIG_DISTRO_DEFAULTS 分支 :442 为
# bootdelay=1（DISTRO_DEFAULTS 为 U-Boot 通用发行版默认环境特性，RDK defconfig
# 启用它，此分支实际生效）；非 DISTRO 分支 :446 为 bootdelay=3。修改实际生效分支：
sed -i '442s/"bootdelay=1\\0"/"bootdelay=0\\0"/' include/configs/x5.h

# 第 3 步：验证
grep -n "bootdelay" include/configs/x5.h
```

风险点：失去 U-Boot 命令行进入窗口，启动脚本执行失败后仍可在串口按 Ctrl+C 中断。

### 静默控制台

操作步骤：

```bash
cd <SDK源码目录>/source/bootloader/uboot/configs
cp hobot_x5_rdk_nand_defconfig hobot_x5_rdk_nand_defconfig.bak
cat >> hobot_x5_rdk_nand_defconfig << 'EOF'
CONFIG_SILENT_CONSOLE=y
CONFIG_SILENT_U_BOOT_ONLY=y
EOF
grep -E "SILENT|CC_OPTIMIZE" hobot_x5_rdk_nand_defconfig
```

说明：CONFIG_SILENT_U_BOOT_ONLY 限定静默只作用于 U-Boot 阶段，内核启动后串口恢复正常。

风险点：U-Boot 阶段串口输出静默，固件问题的定位难度上升（BL1/BL31 的 NOTICE 输出不受影响，仍可观察）。

### 编译级别改 -Os

说明：U-Boot 顶层 Makefile 的 -Os 由 CONFIG_CC_OPTIMIZE_FOR_SIZE 门控，改用 -Os 必须修改 defconfig 的 choice 取值，而非改 Makefile。当前 defconfig 为 CONFIG_CC_OPTIMIZE_FOR_DEBUG=y（-Og）。

操作步骤：

```bash
cd <SDK源码目录>/source/bootloader/uboot/configs
sed -i 's/^CONFIG_CC_OPTIMIZE_FOR_DEBUG=y/CONFIG_CC_OPTIMIZE_FOR_SIZE=y/' hobot_x5_rdk_nand_defconfig
```

风险点：无已知功能风险，编译产物体积减小。

### miniboot 编译与刷入

```bash
# 第 1 步：编译 miniboot 全量镜像
cd <SDK源码目录>/source/bootloader/build
./xbuild.sh lunch board_x5_rdk_ubuntu_nand_sdcard_release_config
./xbuild.sh uboot && ./xbuild.sh miniboot && ./xbuild.sh
ls -la out/product/nand_disk.img     # 约 8912896 字节

# 第 2 步：推送升级包到板子 OTA 目录（按日期命名即被视为最新版本）
scp out/product/nand_disk.img root@<板卡IP>:/lib/firmware/rdk/miniboot/default/disk_nand_minimum_boot_<日期YYYYMMDD>.img

# 第 3 步：板端执行升级（自动按 7MB/1.5MB 拆分写入 miniboot 与 ubootenv 分区）
ssh root@<板卡IP> "rdk-miniboot-update -f /lib/firmware/rdk/miniboot/default/disk_nand_minimum_boot_<日期YYYYMMDD>.img"

# 第 4 步：断电重启生效。升级过程约 1 分钟，期间不可断电
```

验证：串口不再出现 Hit SPACE key to stop autoboot 等待窗口；U-Boot 阶段串口输出静默（内核启动后串口恢复）。

回退方法：还原 6.1~6.3 修改前备份的源码文件，重新构建刷写；或刷入板子 /lib/firmware/rdk/miniboot/default/ 目录下日期较早的官方出厂包。

## 内核配置精简（需 SDK 编译环境）

现状：内核启动时逐一初始化 8 个 CPU 的 ETM（Embedded Trace Module，嵌入式追踪单元）追踪单元，产生大量初始化消息与耗时；调试信息与全量符号表使内核镜像增大近 1 MB。

操作步骤：

```bash
# 第 1 步：备份 defconfig
cd <SDK源码目录>/source/kernel
cp arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig.bak

# 第 2 步：删除以下十行（可用编辑器手动删除，或执行下面的 sed）
sed -i '/^CONFIG_CORESIGHT=/d;/^CONFIG_CORESIGHT_LINK_AND_SINK_TMC=/d;/^CONFIG_CORESIGHT_CATU=/d;/^CONFIG_CORESIGHT_SINK_TPIU=/d;/^CONFIG_CORESIGHT_SINK_ETBV10=/d;/^CONFIG_CORESIGHT_SOURCE_ETM4X=/d;/^CONFIG_CORESIGHT_CTI=/d;/^CONFIG_CORESIGHT_CTI_INTEGRATION_REGS=/d;/^CONFIG_KALLSYMS_ALL=/d;/^CONFIG_DEBUG_INFO_DWARF4=/d' arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig

# 第 3 步：验证（输出 0 为删除完成）
grep -cE "CORESIGHT|KALLSYMS_ALL|DEBUG_INFO_DWARF4" arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig

# 第 4 步：重新编译内核与 deb
cd <SDK源码目录>
./mk_kernel.sh
./mk_debs.sh hobot-boot

# 第 5 步：安装到板子
scp deploy/deb_pkgs/hobot-boot_*.deb root@<板卡IP>:/tmp/
ssh root@<板卡IP> "dpkg -i /tmp/hobot-boot_*.deb && sync && reboot"
```

验证：重启后 ls -lh /boot/Image 约 22.5 MB；zcat /proc/config.gz | grep CORESIGHT 输出空或 not set。

风险点：①失去 ARM CoreSight/ETM（Embedded Trace Module，嵌入式追踪单元）硬件追踪能力，芯片级调试场景受影响，应用开发不受影响；②内核 oops 报告符号解析变粗，无法用 GDB 附加调试内核。

回退方法：还原备份的 defconfig，重新执行编译与安装。

## 显示链路优化

本章三项共同实施，解决显示设备就绪晚、lightdm 起动过早导致的自动登录失效问题。均在板端执行，无需编译。

### 显示驱动模块加载前置

现状：显示驱动 vs_drm 在模块加载脚本（/etc/init.d/S70loadko）中位于全列表末尾，其前有摄像头、音频、GPU 等十余个 modprobe 串行执行，显示设备约 6.5 s 才就绪。

检查方法（输出时间小于 5 s 为已生效，跳过本项）：

```bash
dmesg | grep "Initialized vs-drm" | grep -oE "^\[[ 0-9.]+\]"
```

操作步骤：

```bash
# 第 1 步：备份
cp /etc/init.d/S70loadko /etc/init.d/S70loadko.bak

# 第 2 步：在脚本主流程第一个 modprobe 之前插入显示链三件套
# （依赖关系：vs_drm 依赖 drm_kms_helper 与 vs-x5-syscon-bridge）
python3 - << 'EOF'
s = open("/etc/init.d/S70loadko").read()
anchor = "\t\tmodprobe vs_isc\n"
disp = "\t\tmodprobe drm_kms_helper\n\t\tmodprobe vs-x5-syscon-bridge\n\t\tmodprobe vs_drm\n"
assert s.count(anchor) == 1, "锚点不唯一，请手工编辑"
open("/etc/init.d/S70loadko","w").write(s.replace(anchor, disp + anchor))
print("OK")
EOF
reboot
```

验证：重启后 dmesg | grep "Initialized vs-drm" 的时刻应明显提前。

风险点：摄像头、VPU、GPU 模块改在显示驱动之后加载——相机采集链路在此顺序下的回归验证未覆盖，使用摄像头采样时若异常，按本节回退方法还原。

回退方法：

```bash
cp /etc/init.d/S70loadko.bak /etc/init.d/S70loadko
reboot
```

### lightdm 等待显示设备就绪

背景：lightdm/X 启动早于 vs_drm 注册时，X server 无法连接显示管线而失败，lightdm 回退登录界面，自动登录失效。8.1 与 8.2 两项需共同实施。

检查方法：本次启动若出现过登录界面而非自动进入桌面，则执行本项。

操作步骤：

```bash
mkdir -p /etc/systemd/system/lightdm.service.d
cat > /etc/systemd/system/lightdm.service.d/20-wait-dri.conf << 'EOF'
[Service]
ExecStartPre=/bin/sh -c "n=0; while [ ! -e /dev/dri/card0 ] && [ $n -lt 100 ]; do sleep 0.1; n=$((n+1)); done"
EOF
systemctl daemon-reload
```

该 drop-in 使 lightdm 等待显示设备就绪（最长 10 s）后再启动，自动登录恢复正常。

风险点：显示驱动加载失败时，lightdm 白等 10 s 后照常回退，额外延迟而非新故障。

回退方法：

```bash
rm /etc/systemd/system/lightdm.service.d/20-wait-dri.conf
systemctl daemon-reload
```

### NetworkManager 启动解耦

现状：启动链为 graphical.target ← lightdm ← systemd-user-sessions ← network.target ← NetworkManager（+5.1 s）。桌面不依赖网络就绪，但 lightdm 被启动链拴在 NM 之后。

检查方法：

```bash
systemd-analyze critical-chain graphical.target | grep NetworkManager
```

输出包含 NetworkManager 时执行本项；不包含则跳过。

操作步骤：

```bash
mkdir -p /etc/systemd/system/NetworkManager.service.d
printf "[Service]\nType=simple\n" > /etc/systemd/system/NetworkManager.service.d/10-type-simple.conf
systemctl daemon-reload
```

效果：graphical.target 就绪时间缩短约 5 s。

风险点：依赖 NetworkManager dbus 名称的服务在启动期可能短暂等待（dbus 激活机制自动排队，可自愈）。

回退方法：

```bash
rm /etc/systemd/system/NetworkManager.service.d/10-type-simple.conf
systemctl daemon-reload
```

## 存储与日志 I/O 优化

### fstrim 禁用

依据：SD 卡不支持 TRIM，开机执行 fstrim（耗时 8.7 s）为无效 I/O，且加剧启动期争用。

检查方法（输出 enabled 时执行本项）：

```bash
systemctl is-enabled fstrim.timer 2>&1
```

操作步骤：

```bash
systemctl disable --now fstrim.timer fstrim.service
```

风险点：eMMC 介质上 fstrim 有效，eMMC 启动的板子保留本项。

回退方法：

```bash
systemctl enable --now fstrim.timer
```

### 日志易失化与错误上报禁用

```bash
mkdir -p /etc/systemd/journald.conf.d
printf "[Journal]\nStorage=volatile\n" > /etc/systemd/journald.conf.d/10-volatile.conf
ln -sf /dev/null /etc/systemd/system/whoopsie.path
systemctl daemon-reload
```

风险点：日志不落盘，重启后丢失，影响异常问题的事后排查（按产品需求取舍）；whoopsie.path 为 Ubuntu 错误上报监控，关闭无功能影响。

回退方法：删除上述 conf 文件与符号链接，执行 systemctl daemon-reload。

## 效果验证

```bash
# 总时间与各阶段拆分
systemd-analyze

# 各服务耗时排名
systemd-analyze blame | head -30

# 启动关键路径
systemd-analyze critical-chain graphical.target

# 生成启动时序图（SVG）
systemd-analyze plot > /tmp/boot.svg

# 内核日志（quiet 模式下查看完整日志用 dmesg）
dmesg | less

# 内核镜像
ls -lh /boot/Image /boot/Image.lz4
```

上电到桌面亮起的完整时间用秒表测量：从按上电开始计时，桌面图标显示完成停止。首次启动包含系统初始化流程（明显偏慢），对比数据应在第二次及之后的启动上采集。

## 优化前后耗时

- 优化前（官方镜像原始状态）：上电到桌面显示完成约 **35 秒**
- 完成本文全部优化后：上电到桌面显示完成约 **25~26 秒**

说明：时间为真断电冷启动、从上电到桌面图标显示完成的口径；首次启动包含系统初始化流程，其耗时不算入对比数据，应取第二次及之后启动的时间。

分段时间构成（未优化 → 优化后）：系统固件约 5 s → 约 2.6 s；内核约 5 s → 约 1.5 s；用户空间服务约 14.5 s → 约 7.4 s；桌面会话约 10 s → 约 8.5 s。固件段的剩余部分（miniboot/BL31/DDR 训练）不在本文手段范围内。
