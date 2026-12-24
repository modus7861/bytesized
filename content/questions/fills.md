## port-https | fill | C4.1 S3.2 S4.1 P2.4
title: Secure web port
ask: Complete the rule so visitors can reach the site over HTTPS.
text: allow tcp from any to web-01 port ___
accept: 443
hint: One number
why: HTTPS uses TCP port 443. Plain HTTP uses 80.
refs: IANA Port Numbers

## port-ssh | fill | C4.1 S4.1 P2.4 S4.5
title: Remote shell port
ask: Complete the rule so admins can use SSH.
text: allow tcp from 10.0.9.0/24 to srv-01 port ___
accept: 22
hint: One number
why: SSH uses TCP port 22. Telnet, which sends everything unprotected, uses 23.
refs: IANA Port Numbers

## port-rdp | fill | S4.5 S3.2 P5.2 P2.2
title: Block remote desktop
ask: Complete the rule that blocks Remote Desktop from the internet.
text: deny tcp from internet to any port ___
accept: 3389
hint: One number
why: Remote Desktop uses TCP port 3389. Open to the internet, it is a frequent target for password attacks.
refs: MITRE ATT&CK T1021.001

## ale-math | fill | S5.2 C1.2 C2.2
title: What does it cost a year?
ask: One outage costs $8,000. It is expected 3 times a year. Work out the ALE.
text: ALE = $___
accept: 24000; 24,000; $24,000
hint: A number
why: ALE is the loss from one event times the yearly rate: 8,000 x 3 = 24,000.
refs: NIST SP 800-30

## sle-math | fill | S5.2 C1.2
title: One bad day
ask: An asset is worth $50,000. A flood would destroy 40% of it. Work out the SLE.
text: SLE = $___
accept: 20000; 20,000; $20,000
hint: A number
why: SLE is asset value times exposure factor: 50,000 x 0.4 = 20,000.
refs: NIST SP 800-30

## bash-equal | fill | P2.3 P4.10
title: Compare two numbers in Bash
ask: Complete the test so it is true when the count is exactly 5.
text: if [ "$count" ___ 5 ]; then
accept: -eq
hint: An operator
why: Bash uses -eq to compare numbers and = to compare text.
refs: Bash Reference Manual

## ps-filter | fill | P2.3 Y1.3
title: Filter in PowerShell
ask: Complete the pipeline that keeps only running services.
text: Get-Service | ___ Status -eq Running
accept: Where-Object; where; ?
hint: A command
why: Where-Object filters the objects passed to it. Its short forms are where and ?.
refs: PowerShell Documentation

## dmarc-policy | fill | S4.5 S2.2
title: Refuse forged mail
ask: Complete the DMARC record so receivers refuse mail that fails the checks.
text: v=DMARC1; p=___; rua=mailto:dmarc@example.com
accept: reject
hint: One word
why: The value none only monitors, quarantine sends to spam and reject refuses the message.
refs: RFC 7489

## cidr-size | fill | C4.2 C4.1 P1.1 P2.2
title: How big is the subnet?
ask: The scope lists 10.0.4.0/24. How many usable host addresses is that?
text: 10.0.4.0/24 has ___ usable host addresses
accept: 254
hint: A number
why: A /24 has 256 addresses. The network and broadcast addresses are not used for hosts.
refs: RFC 4632

## metadata-ip | fill | P4.6 C4.3 S3.1
title: The address inside every cloud server
ask: Complete the address that a cloud server uses to ask about itself.
text: http://169.254.___/latest/meta-data/
accept: 169.254
hint: The last two parts
why: 169.254.169.254 is reachable only from the server itself, which is why SSRF flaws are used to reach it.
refs: MITRE ATT&CK T1552.005

## sqli-fix | fill | P1.5 S2.3 P4.5
title: Close the injection
ask: Complete the query so the user's input is never run as SQL.
text: SELECT * FROM users WHERE email = ___
accept: ?; $1; :email; @email; %s
hint: A placeholder
why: A placeholder keeps the input separate from the command. Different databases write it as ?, $1, :name, @name or %s.
refs: OWASP SQL Injection Prevention

## mttd-math | fill | Y4.2 S4.4 C2.4
title: How long until we noticed?
ask: Three intrusions were noticed after 2, 4 and 12 days. Work out the mean time to detect.
text: MTTD = ___ days
accept: 6; six
hint: A number
why: Add them and divide by three: 18 / 3 = 6. One slow case pulls the mean up, so look at the spread too.
refs: NIST SP 800-61

## event-id | fill | Y1.2 S4.9 Y1.3
title: The failed sign-in event
ask: Complete the search for failed Windows sign-ins.
text: index=windows EventCode=___
accept: 4625
hint: Four digits
why: 4625 records a failed sign-in. 4624 records a success.
refs: MITRE ATT&CK T1110

## attack-id | fill | Y3.1 P1.3 C5.2
title: Name the technique
ask: Complete the ATT&CK technique ID for phishing.
text: Initial Access, Phishing: T___
accept: 1566; T1566
hint: Four digits
why: T1566 is Phishing. Valid Accounts is T1078 and Brute Force is T1110.
refs: MITRE ATT&CK T1566

## uptime-math | fill | S3.4 S5.3 C2.2
title: What does 99.9% allow?
ask: An SLA promises 99.9% uptime over a 30-day month. About how many minutes of downtime is that?
text: About ___ minutes
accept: 43; 43.2; 43.20
hint: A number
why: 30 days is 43,200 minutes, and 0.1% of that is 43.2.
refs: NIST SP 800-34
