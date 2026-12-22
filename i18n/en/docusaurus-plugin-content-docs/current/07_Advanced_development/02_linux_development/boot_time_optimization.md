---
sidebar_position: 5
sidebar_versions: ">= 3.6.0"
sidebar_products: "RDK X5, RDK X5 Module"
---

# 7.2.5 Boot Time Optimization

## Overview

After power-on, the RDK X5 / RDK X5 Module takes about half a minute to reach the desktop. Devices that are frequently powered on and off go through this wait every time, which hurts the user experience and slows down post-flash verification on the production line. This document consolidates a set of verified boot-time optimizations covering five areas: service trimming, kernel boot parameters, U-Boot configuration, kernel image compression, and display pipeline / I/O adjustments. With the optimizations in this guide applied, the boot time is noticeably shorter; exact before/after figures are given at the end of this guide.

All operations are performed on the board as the root user. Each optimization item provides a check method (skip if already applied), detailed steps, risk notes, and rollback instructions; after finishing everything, verify the results using the methods in the "Result Verification" section.

## Optimization Overview

| No. | Optimization | Effect | Risk | Requires build |
|---|---|---|---|---|
| 1 | Disable the boot-time APT source switching service | Removes the unbounded network wait after boot | Medium | No |
| 2 | Skip keyboard and console setup | Frees ~10 s on the boot critical path | Low | No |
| 3 | Disable the Bluetooth management daemon | Reduces boot-time resource usage | Low | No |
| 4 | Disable dnsmasq | Removes the timeout wait of a service that fails at every boot | Low | No |
| 5 | Disable other background services | Reduces boot-time resource usage | Low | No |
| 6 | Fix the miniboot update service exit code | Removes the red FAILED at every boot | Zero | No |
| 7 | Disable the time sync service | Reduces parallel usage | Medium | No |
| 8 | Slim down kernel boot parameters | Removes serial-print blocking of kernel startup | Low | No |
| 9 | LZ4-compressed kernel image | Kernel image and load time roughly halved | Low | No |
| 10 | U-Boot bootdelay set to 0 | Removes the 1 s boot wait window | Low | Yes (U-Boot) |
| 11 | U-Boot silent console | Removes serial-print blocking during firmware | Low | Yes (U-Boot) |
| 12 | U-Boot optimization level -Os | Smaller image, faster execution | Low | Yes (U-Boot) |
| 13 | Kernel without CoreSight/ETM | Less init overhead and log noise | Low | Yes (kernel) |
| 14 | Kernel without KALLSYMS_ALL and DEBUG_INFO | Kernel image ~0.93 MB smaller | Low | Yes (kernel) |
| 15 | Display driver modules loaded first | Display device ready ~2 s earlier | Low | No |
| 16 | lightdm waits for the display device | Fixes the auto-login race | Low | No |
| 17 | NetworkManager startup decoupling | lightdm no longer waits for the network service | Low | No |
| 18 | Disable fstrim | Removes useless TRIM overhead on SD cards | Low | No |
| 19 | Volatile journal + disable error reporting | Less boot-time disk writes | Low | No |

Note: items 1 and 6~14 (service trimming, kernel parameters and configuration, U-Boot settings, kernel image compression) are already built into the official image; items 15~19 (display pipeline and I/O adjustments) go beyond the built-in set. Each item includes a check method — skip those already applied on your system.

## Service Trimming

All operations in this chapter are performed on the board; no compilation needed.

### 1. Disable the boot-time APT source switching service

Problem: the hobot-switch-aptsource service waits for the network to come online before switching APT sources; when the network is not ready it waits without limit, keeping systemd from reporting startup completion (tail up to 96 s) and blocking network and package operations for about a minute after boot.

Check method (disabled or masked means already applied):

```bash
systemctl is-enabled hobot-switch-aptsource.service
```

Steps:

```bash
systemctl disable --now hobot-switch-aptsource.service
ln -sfn /dev/null /etc/systemd/system/hobot-switch-aptsource.service
systemctl daemon-reload
```

Risk notes: the APT source no longer switches automatically with the network environment; edit /etc/apt/sources.list manually when needed.

Rollback:

```bash
rm -f /etc/systemd/system/hobot-switch-aptsource.service
systemctl enable --now hobot-switch-aptsource.service
```

### 2. Skip keyboard and console setup

Problem: keyboard-setup loads keymap files and console-setup configures the console font; together they occupy about 10 s of the boot critical path, while the graphical desktop does not depend on them.

Steps:

```bash
# Step 1: create the two drop-ins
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

# Step 2: reload and verify
systemctl daemon-reload
systemctl restart keyboard-setup console-setup
systemctl is-active keyboard-setup console-setup
```

Verification: output active (exited) means the two units are now instant no-ops; after reboot graphical.target should complete noticeably earlier (comparison methods in the "Result Verification" section).

Risk notes: the physical keyboard may fall back to the default English layout in TTY text consoles; the graphical desktop is unaffected.

Rollback:

```bash
rm -rf /etc/systemd/system/keyboard-setup.service.d /etc/systemd/system/console-setup.service.d
systemctl daemon-reload
```

### 3. Disable the Bluetooth management daemon

Problem: blueman-mechanism is the background service of the Bluetooth GUI management tool and consumes resources during boot.

Steps:

```bash
systemctl disable --now blueman-mechanism.service
ln -sfn /dev/null /etc/systemd/system/blueman-mechanism.service
```

Verification:

```bash
systemctl is-enabled blueman-mechanism.service; systemctl is-active blueman-mechanism.service
# disabled and inactive
```

Risk notes: the desktop Bluetooth management GUI is unavailable; bluetoothctl and Bluetooth hardware are unaffected; the desktop log shows blueman errors, which is expected.

Rollback:

```bash
rm -f /etc/systemd/system/blueman-mechanism.service
systemctl enable --now blueman-mechanism.service
```

### 4. Disable dnsmasq

Problem: on some images this service fails at every boot and waits for its timeout.

Check method: output not-found means the system does not ship this service — skip this item.

Steps:

```bash
systemctl disable --now dnsmasq.service
```

Risk notes: DHCP breaks when the board acts as a WiFi hotspot (AP mode); connecting as a WiFi client is unaffected.

Rollback:

```bash
systemctl enable --now dnsmasq.service
```

### 5. Disable other background services

Risk notes per service:

| Service | Risk |
|---|---|
| rpcbind.service | NFS network mounts unavailable |
| sysstat.service | Historical sar/iostat data collection unavailable |
| e2scrub_reap.service | Periodic ext4 maintenance lost |
| networking.service | None (NetworkManager already handles networking) |
| ua-reboot-cmds.service | None (Ubuntu Pro not in use) |
| ubuntu-advantage.service | None (same as above) |
| tftpd-hpa.service | The board can no longer serve TFTP |

Steps:

```bash
systemctl disable --now rpcbind.service sysstat.service e2scrub_reap.service networking.service
systemctl disable --now ua-reboot-cmds.service ubuntu-advantage.service
systemctl disable --now tftpd-hpa.service 2>/dev/null || update-rc.d tftpd-hpa disable
for u in rpcbind sysstat e2scrub_reap networking ua-reboot-cmds ubuntu-advantage tftpd-hpa; do ln -sfn /dev/null /etc/systemd/system/$u.service; done
systemctl daemon-reload
```

Verification:

```bash
for u in rpcbind sysstat e2scrub_reap networking tftpd-hpa; do systemctl is-enabled $u.service; done
# all disabled or masked
```

Rollback:

```bash
for u in rpcbind sysstat e2scrub_reap networking ua-reboot-cmds ubuntu-advantage tftpd-hpa; do rm -f /etc/systemd/system/$u.service; done
systemctl daemon-reload
systemctl enable --now rpcbind.service sysstat.service e2scrub_reap.service networking.service
systemctl enable --now ua-reboot-cmds.service ubuntu-advantage.service
systemctl enable tftpd-hpa.service 2>/dev/null || update-rc.d tftpd-hpa enable
```

### 6. Fix the miniboot update service exit code

Problem: rdk-miniboot-update -a returns exit code 1 when "the current version is fine, no update needed", so systemd marks the service as failed and every boot shows a red FAILED.

Steps:

```bash
mkdir -p /etc/systemd/system/auto_update_miniboot.service.d
cat > /etc/systemd/system/auto_update_miniboot.service.d/override.conf << 'EOF'
[Service]
SuccessExitStatus=1
EOF
systemctl daemon-reload
systemctl show auto_update_miniboot -p SuccessExitStatus
```

Risk notes: none (only changes how systemd judges the exit code).

Rollback:

```bash
rm /etc/systemd/system/auto_update_miniboot.service.d/override.conf
systemctl daemon-reload
```

### 7. Disable the time sync service

Note: depending on the image, the time sync service is ntp.service or chrony.service — disable the one that exists (check first).

Check method:

```bash
systemctl is-enabled ntp.service chrony.service 2>&1
```

Steps:

```bash
systemctl disable --now ntp.service
systemctl disable --now chrony.service
ln -sfn /dev/null /etc/systemd/system/chrony.service
systemctl daemon-reload
```

Risk notes: medium. The RDK X5 / RDK X5 Module has no battery-backed RTC; after a power cut the clock resets. With sync disabled the clock no longer auto-syncs, affecting HTTPS certificate validation, log timestamps and scheduled tasks. Sync manually once when online:

```bash
timedatectl set-ntp true
```

Rollback:

```bash
rm -f /etc/systemd/system/chrony.service
systemctl enable --now chrony.service
systemctl enable --now ntp.service
```

## Slim Down Kernel Boot Parameters

Problem: without quiet, the kernel streams hundreds of init log lines to the serial console ttyS0 (115200 bps on RDK X5, 921600 bps on RDK X5 Module). At 10 bits per character that is about 11520 bytes/s; roughly 400 lines × 80 characters ≈ 32000 characters ≈ 2.8 s of pure output. The serial FIFO is only 16~64 bytes, so the CPU blocks waiting for transmissions when the buffer fills.

Check method (≥1 means already applied, skip):

```bash
grep -c "quiet loglevel=3" /boot/boot.cmd
```

Steps:

```bash
# Step 1: backup
cp /boot/boot.cmd /boot/boot.cmd.bak
cp /boot/boot.scr /boot/boot.scr.bak

# Step 2: edit bootargs (insert quiet and loglevel=3 after ${console_args})
sed -i 's/setenv bootargs "${console_args} ${rootfs_args}/setenv bootargs "${console_args} quiet loglevel=3 ${rootfs_args}/' /boot/boot.cmd

# Step 3: verify the change
grep "setenv bootargs" /boot/boot.cmd

# Step 4: recompile boot.scr (U-Boot only reads boot.scr; mkimage ships with the image)
cd /boot && mkimage -C none -A arm -T script -d boot.cmd boot.scr

# Step 5: flush and reboot
sync
reboot
```

Verification after reboot: cat /proc/cmdline contains quiet loglevel=3; the kernel phase of systemd-analyze drops to 1~2 s.

Note: console_args has two variants (x5_boot_ui = console gives console=tty0 console=ttyS0,...; otherwise console=ttyS0,... fbcon=map:1); quiet and loglevel apply to both.

Risk notes: ① kernel warnings/info logs no longer stream to the serial console during boot — use dmesg for debugging; ② a broken boot.scr compile causes boot failure, keep the backup file.

Rollback:

```bash
cp /boot/boot.cmd.bak /boot/boot.cmd
cp /boot/boot.scr.bak /boot/boot.scr
sync
reboot
```

## LZ4-Compressed Kernel Image Boot

Mechanism: the kernel build system already supports LZ4 (the Image.lz4 target in arch/arm64/boot/Makefile; CONFIG_HOBOT_BOOT_LZ4=y is enabled in the defconfig). The image boot.cmd (lines 11~18 of /boot/boot.cmd) ships a probe: at boot it checks whether /boot contains Image.lz4; if present it sets imagefile=Image.lz4, kernel_comp_addr_r=0x88000000 and kernel_comp_size=0x4000000 and takes the U-Boot decompression path; if absent it falls back to the uncompressed Image.

Benefit: the uncompressed Image is about 22.5 MB; LZ4-compressed it is 13.8 MB and the load time roughly halves (documented 1078 ms → 559 ms). Combined with items 10~12 of this guide (silent console, -Os), the measured firmware phase dropped from 4.86 s to 2.59 s.

Check method (both satisfied means already in effect, skip):

```bash
grep -c "Image.lz4" /boot/boot.cmd        # ≥1 = probe block present
ls -lh /boot/Image.lz4 2>/dev/null        # present = compressed file in place
```

Steps (probe present, only the compressed file missing):

```bash
# Step 1: generate the compressed file on a host PC (lz4 required: apt install lz4)
scp root@<board IP>:/boot/Image .
lz4 -1 -f Image Image.lz4

# Step 2: push it back to the board
scp Image.lz4 root@<board IP>:/boot/

# Step 3: flush and reboot
ssh root@<board IP> "sync"
# reboot the board
```

Verification: the serial log shows Found ... Image.lz4, using compressed kernel.

Risk notes: an out-of-range kernel_comp_addr_r causes a boot loop ; the current image ships the correct address, only legacy boot.cmd hand-edits need care.

Rollback:

```bash
rm /boot/Image.lz4 && reboot   # the probe block automatically falls back to the uncompressed Image
```

For legacy boot.cmd without the probe block, first insert the following into the if test "$`{soc}`" = "x5" branch and recompile boot.scr:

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

Address note: kernel_comp_addr_r=0x88000000 must lie inside [0x88000000, 0x90000000] ; 0x91000000 is a legacy wrong value that exceeds ram_top by 16 MB and causes a boot loop.

## U-Boot Optimization

U-Boot lives in the miniboot partition of the on-board SPI flash, not inside the SD card image. The optimizations in this chapter require modifying the U-Boot source and recompiling/reflashing the miniboot, which needs the RDK SDK source and cross-compilation environment (see the RDK official documentation source-build chapter). Flashing uses the on-board rdk-miniboot-update tool (the official upgrade mechanism with signature verification).

### bootdelay set to 0

Problem: U-Boot shows a 1 s wait window at boot (serial prompt Hit SPACE key to stop autoboot).

Check method: watch the serial output during boot; if the prompt appears with a ~1 s wait, apply this item; skip if there is no wait window.

Steps:

```bash
# Step 1: backup
cd <SDK source dir>/source/bootloader/uboot
cp include/configs/x5.h include/configs/x5.h.bak

# Step 2: edit. The file has two bootdelay entries: the CONFIG_DISTRO_DEFAULTS branch at
# :442 sets bootdelay=1 (RDK defconfig enables DISTRO_DEFAULTS, so this branch is the
# effective one); the non-DISTRO branch at :446 sets bootdelay=3. Edit the effective branch:
sed -i '442s/"bootdelay=1\\0"/"bootdelay=0\\0"/' include/configs/x5.h

# Step 3: verify
grep -n "bootdelay" include/configs/x5.h
```

Risk notes: the U-Boot command-line entry window is gone; if the boot script fails you can still press Ctrl+C on the serial console .

### Silent console

Steps:

```bash
cd <SDK source dir>/source/bootloader/uboot/configs
cp hobot_x5_rdk_nand_defconfig hobot_x5_rdk_nand_defconfig.bak
cat >> hobot_x5_rdk_nand_defconfig << 'EOF'
CONFIG_SILENT_CONSOLE=y
CONFIG_SILENT_U_BOOT_ONLY=y
EOF
```

Note: CONFIG_SILENT_U_BOOT_ONLY limits the silence to the U-Boot phase; the serial console returns once the kernel starts.

Risk notes: with the U-Boot phase silent, diagnosing firmware issues gets harder (BL1/BL31 NOTICE output is unaffected and still observable).

### Optimization level -Os

Note: -Os in the top-level U-Boot Makefile is gated by CONFIG_CC_OPTIMIZE_FOR_SIZE; switching to -Os requires changing the choice in the defconfig, not the Makefile. The current defconfig uses CONFIG_CC_OPTIMIZE_FOR_DEBUG=y (-Og).

Steps:

```bash
cd <SDK source dir>/source/bootloader/uboot/configs
sed -i 's/^CONFIG_CC_OPTIMIZE_FOR_DEBUG=y/CONFIG_CC_OPTIMIZE_FOR_SIZE=y/' hobot_x5_rdk_nand_defconfig
```

Risk notes: no known functional risk; the build output becomes smaller.

### Building and flashing the miniboot

```bash
# Step 1: build the full miniboot image
cd <SDK source dir>/source/bootloader/build
./xbuild.sh lunch board_x5_rdk_ubuntu_nand_sdcard_release_config
./xbuild.sh uboot && ./xbuild.sh miniboot && ./xbuild.sh
ls -la out/product/nand_disk.img     # about 8912896 bytes

# Step 2: push the upgrade package to the board OTA directory (named by date = treated as the latest)
scp out/product/nand_disk.img root@<board IP>:/lib/firmware/rdk/miniboot/default/disk_nand_minimum_boot_<YYYYMMDD>.img

# Step 3: run the upgrade on the board (automatically split 7 MB / 1.5 MB into the miniboot and ubootenv partitions)
ssh root@<board IP> "rdk-miniboot-update -f /lib/firmware/rdk/miniboot/default/disk_nand_minimum_boot_<YYYYMMDD>.img"

# Step 4: power-cycle to take effect. The upgrade takes about 1 minute; do not cut power during the flash
```

Verification: the serial log no longer shows the Hit SPACE key to stop autoboot window; the U-Boot phase serial output is silent (the console returns once the kernel starts).

Rollback: restore the source backups (x5.h / defconfig), rebuild and reflash the miniboot; or flash an older official package from the board /lib/firmware/rdk/miniboot/default/ directory.

## Kernel Configuration Trimming (requires the SDK build environment)

Problem: the kernel initializes the ETM (Embedded Trace Module) trace units of all 8 CPUs at boot, producing extra init overhead and log noise; debug info and the full symbol table add nearly 1 MB to the kernel image.

Steps:

```bash
# Step 1: backup the defconfig
cd <SDK source dir>/source/kernel
cp arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig.bak

# Step 2: delete the following ten lines (editors work too, or run this sed)
sed -i '/^CONFIG_CORESIGHT=/d;/^CONFIG_CORESIGHT_LINK_AND_SINK_TMC=/d;/^CONFIG_CORESIGHT_CATU=/d;/^CONFIG_CORESIGHT_SINK_TPIU=/d;/^CONFIG_CORESIGHT_SINK_ETBV10=/d;/^CONFIG_CORESIGHT_SOURCE_ETM4X=/d;/^CONFIG_CORESIGHT_CTI=/d;/^CONFIG_CORESIGHT_CTI_INTEGRATION_REGS=/d;/^CONFIG_KALLSYMS_ALL=/d;/^CONFIG_DEBUG_INFO_DWARF4=/d' arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig

# Step 3: verify (0 = done)
grep -cE "CORESIGHT|KALLSYMS_ALL|DEBUG_INFO_DWARF4" arch/arm64/configs/hobot_x5_rdk_ubuntu_defconfig

# Step 4: rebuild the kernel and the deb
cd <SDK source dir>
./mk_kernel.sh
./mk_debs.sh hobot-boot

# Step 5: install on the board
scp deploy/deb_pkgs/hobot-boot_*.deb root@<board IP>:/tmp/
ssh root@<board IP> "dpkg -i /tmp/hobot-boot_*.deb && sync && reboot"
```

Verification after reboot: ls -lh /boot/Image is about 22.5 MB; zcat /proc/config.gz | grep CORESIGHT prints nothing or not set.

Risk notes: ① ARM CoreSight/ETM hardware tracing (chip-level debug) is lost — application development is unaffected; ② kernel oops symbol resolution gets coarser and GDB attach to the kernel is unavailable.

Rollback: restore the defconfig backup, then rerun the build and install.

## Display Pipeline Optimization

The three items in this chapter are applied together: they fix the display device becoming ready late and the lightdm auto-login race. All are on-board operations, no compilation needed.

### 1. Load display driver modules first

Problem: the display driver vs_drm sits at the END of the module loading script (/etc/init.d/S70loadko), behind camera, audio and GPU modprobes run serially, so the display device only becomes ready around 6.5 s.

Check method (apply this item if the printed time is greater than 5 s):

```bash
dmesg | grep "Initialized vs-drm" | grep -oE "^\[[ 0-9.]+\]"
```

Steps:

```bash
# Step 1: backup
cp /etc/init.d/S70loadko /etc/init.d/S70loadko.bak

# Step 2: insert the display chain trio before the first modprobe of the main flow
# (dependency: vs_drm needs drm_kms_helper and vs-x5-syscon-bridge)
python3 - << 'EOF'
s = open("/etc/init.d/S70loadko").read()
anchor = "\t\tmodprobe vs_isc\n"
disp = "\t\tmodprobe drm_kms_helper\n\t\tmodprobe vs-x5-syscon-bridge\n\t\tmodprobe vs_drm\n"
assert s.count(anchor) == 1, "anchor not unique, edit manually"
open("/etc/init.d/S70loadko","w").write(s.replace(anchor, disp + anchor))
print("OK")
EOF
reboot
```

Verification after reboot: dmesg | grep "Initialized vs-drm" should print a noticeably earlier timestamp.

Effect: the display device becomes ready about 2 s earlier.

Risk notes: camera, VPU and GPU modules now load after the display driver — the camera capture chain has not been regression-tested in this order; if camera sampling misbehaves, revert per this section.

Rollback:

```bash
cp /etc/init.d/S70loadko.bak /etc/init.d/S70loadko
reboot
```

### 2. lightdm waits for the display device

Background: when lightdm/X starts before vs_drm registers, the X server cannot connect to the display pipeline and fails, and lightdm falls back to the login greeter — auto-login breaks. Items 1 and 2 of this chapter must be applied together.

Check method: if this boot showed a login greeter instead of auto-entering the desktop, apply this item.

Steps:

```bash
mkdir -p /etc/systemd/system/lightdm.service.d
cat > /etc/systemd/system/lightdm.service.d/20-wait-dri.conf << 'EOF'
[Service]
ExecStartPre=/bin/sh -c "n=0; while [ ! -e /dev/dri/card0 ] && [ $n -lt 100 ]; do sleep 0.1; n=$((n+1)); done"
EOF
systemctl daemon-reload
```

Note: the drop-in makes lightdm wait for the display device to be ready (up to 10 s) before starting, restoring auto-login.

Risk notes: if the display driver itself fails to load, lightdm waits 10 s and then falls back as usual — extra delay, not a new fault.

Rollback:

```bash
rm /etc/systemd/system/lightdm.service.d/20-wait-dri.conf
systemctl daemon-reload
```

### 3. NetworkManager startup decoupling

Problem: the boot chain is graphical.target ← lightdm ← systemd-user-sessions ← network.target ← NetworkManager (+5.1 s). The desktop does not depend on network readiness, but lightdm is chained behind NM.

Check method:

```bash
systemd-analyze critical-chain graphical.target | grep NetworkManager
```

If the output contains NetworkManager, apply this item; otherwise skip.

Steps:

```bash
mkdir -p /etc/systemd/system/NetworkManager.service.d
printf "[Service]\nType=simple\n" > /etc/systemd/system/NetworkManager.service.d/10-type-simple.conf
systemctl daemon-reload
```

Effect: graphical.target readiness shortens by about 5 s.

Risk notes: services depending on the NetworkManager dbus name may briefly wait during startup (the dbus activation mechanism queues requests and self-heals).

Rollback:

```bash
rm /etc/systemd/system/NetworkManager.service.d/10-type-simple.conf
systemctl daemon-reload
```

## Storage and Log I/O Optimization

### 1. Disable fstrim

Rationale: SD cards do not support TRIM, so running fstrim at boot (8.7 s in the service ranking) is useless I/O that worsens boot-time contention.

Check method (apply this item when the output is enabled):

```bash
systemctl is-enabled fstrim.timer 2>&1
```

Steps:

```bash
systemctl disable --now fstrim.timer fstrim.service
```

Risk notes: fstrim is valid on eMMC media; boards booting from eMMC keep this item.

Rollback:

```bash
systemctl enable --now fstrim.timer
```

### 2. Volatile journal and disable error reporting

```bash
mkdir -p /etc/systemd/journald.conf.d
printf "[Journal]\nStorage=volatile\n" > /etc/systemd/journald.conf.d/10-volatile.conf
ln -sfn /dev/null /etc/systemd/system/whoopsie.path
systemctl daemon-reload
```

Risk notes: with journald volatile the logs are not persisted and are lost on reboot, which hurts post-mortem troubleshooting (a product-level trade-off); whoopsie.path is the Ubuntu error-reporting monitor and disabling it has no functional impact.

Rollback: delete the conf file and the symlink, then systemctl daemon-reload.

## Result Verification

```bash
# Total time and phase breakdown
systemd-analyze

# Per-service duration ranking
systemd-analyze blame | head -30

# Boot critical path
systemd-analyze critical-chain graphical.target

# Boot timing chart (SVG)
systemd-analyze plot > /tmp/boot.svg

# Kernel log (use dmesg while quiet is applied)
dmesg | less

# Kernel images
ls -lh /boot/Image /boot/Image.lz4
```

The full power-on to desktop time is measured with a stopwatch: start timing when power is applied and stop when the desktop icons finish rendering. The first boot includes system initialization (noticeably slower), so comparison data should be collected on the second and subsequent boots.

## Power-On to Desktop Duration

- Before optimization (official image, stock state): about **35 seconds** from power-on to the desktop finishing rendering
- After completing all optimizations in this guide: about **20 seconds**

Note: times are measured on a true cold power cycle, from applying power to the desktop icons finishing rendering; the first boot runs system initialization and is excluded from comparisons — take second and subsequent boots.
