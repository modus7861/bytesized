## nmap-all-ports | command | P2.4 P2.2 P3.1
title: Every port, with versions
ask: Scan all TCP ports on 10.0.0.5 and report service versions.
parts: nmap ~ -sV ~ -p- ~ 10.0.0.5
or: nmap ~ -p- ~ -sV ~ 10.0.0.5
extra: -sn ~ -O
why: -p- covers all 65,535 ports and -sV asks each open one for its version. -sn would skip ports completely.
refs: Nmap Reference Guide

## chmod-key | command | C3.2 S4.1 C5.1 S2.5
title: Lock down a key file
ask: Make id_rsa readable and writable by its owner only.
parts: chmod ~ 600 ~ id_rsa
extra: 777 ~ 644 ~ chown
why: 6 is read and write for the owner. The two zeros give the group and everyone else nothing.
refs: NIST SP 800-53 AC-6

## dig-axfr | command | P2.2 P2.1
title: Ask for the whole zone
ask: Request a zone transfer of example.com from ns1.example.com.
parts: dig ~ axfr ~ example.com ~ @ns1.example.com
or: dig ~ @ns1.example.com ~ example.com ~ axfr
or: dig ~ @ns1.example.com ~ axfr ~ example.com
extra: mx ~ +short
why: axfr asks for a full copy of the zone. A well-configured server refuses strangers.
refs: MITRE ATT&CK T1590.002

## tcpdump-host | command | Y1.3 S4.9 P2.4
title: Record one host's DNS
ask: Capture DNS traffic for 10.0.2.31 on eth0 and save it to dns.pcap.
parts: tcpdump ~ -i eth0 ~ -w dns.pcap ~ host 10.0.2.31 and port 53
or: tcpdump ~ -w dns.pcap ~ -i eth0 ~ host 10.0.2.31 and port 53
extra: -r dns.pcap ~ port 80
why: -i picks the interface and -w writes a file. -r would read one instead.
refs: tcpdump manual

## openssl-encrypt | command | S1.4 S3.3 C5.1
title: Encrypt a file
ask: Encrypt plan.txt to plan.enc with AES-256 and a key made from a password.
parts: openssl enc ~ -aes-256-cbc ~ -pbkdf2 ~ -in plan.txt ~ -out plan.enc
extra: -d ~ -md5
why: -pbkdf2 makes guessing the password slow. -d would decrypt instead.
refs: NIST SP 800-132

## ssh-allow | command | S4.5 C4.1 C4.2 S3.2
title: Admins only
ask: Allow SSH to this server only from the admin subnet 10.0.9.0/24.
parts: iptables ~ -A INPUT ~ -p tcp ~ --dport 22 ~ -s 10.0.9.0/24 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -s 10.0.9.0/24 ~ -p tcp ~ --dport 22 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -p tcp ~ -s 10.0.9.0/24 ~ --dport 22 ~ -j ACCEPT
extra: -j DROP ~ --dport 80
why: The rule matches the source network and port 22, then accepts. It only limits access if a later rule drops everything else.
refs: NIST SP 800-41

## ps-failed | command | Y1.3 S4.9 P2.3 S4.4
title: Find failed sign-ins on Windows
ask: List failed sign-in events from the Security log.
parts: Get-WinEvent ~ -FilterHashtable ~ @{LogName='Security'; Id=4625}
extra: @{LogName='Security'; Id=4624} ~ Get-Process
why: 4625 is a failed sign-in. 4624 is a successful one.
refs: MITRE ATT&CK T1110

## bash-sweep | command | P2.3 P4.10
title: Loop over a list
ask: Build a loop that checks port 443 on every address in hosts.txt.
parts: for h in $(cat hosts.txt); ~ do ~ nc -zv $h 443; ~ done
extra: while ~ fi
why: A for loop runs the check once per line. -z tests the port without sending data.
refs: Bash Reference Manual

## sudo-check | command | P4.4 P5.1
title: What can I run as root?
ask: List the commands the current user may run with sudo.
parts: sudo ~ -l
extra: -i ~ -u root
why: -l lists your sudo rights without running anything. A loose entry is a common route to root.
refs: MITRE ATT&CK T1548.003

## smb-signing | command | P4.2 P5.2 P2.2
title: Which hosts can be relayed to?
ask: Check whether hosts in 10.0.0.0/24 require SMB signing.
parts: nmap ~ -p 445 ~ --script smb2-security-mode ~ 10.0.0.0/24
or: nmap ~ --script smb2-security-mode ~ -p 445 ~ 10.0.0.0/24
extra: -p 443 ~ -sn
why: SMB uses port 445. Hosts that do not require signing can be targets of a relay.
refs: MITRE ATT&CK T1557.001

## s3-private | command | C4.3 S3.1 P4.6 S4.1
title: Close a public bucket
ask: Block public access to the storage bucket named reports.
parts: aws s3api ~ put-public-access-block ~ --bucket reports ~ --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
extra: delete-bucket ~ get-public-access-block
why: Settings like this are the customer's side of shared responsibility. Reading the setting would not change it.
refs: AWS S3 Block Public Access

## useradd-disable | command | C3.1 S4.6 C1.1
title: Someone left today
ask: Lock the Linux account tgomez without deleting its files.
parts: usermod ~ -L ~ tgomez
extra: userdel -r ~ -U
why: -L locks the password. Deleting the account with -r would also remove files that may be needed. SSH keys must be removed separately.
refs: NIST SP 800-53 AC-2
