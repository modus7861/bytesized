## nmap-all-ports | command | P2.4 P2.2 P3.1
title: Every port, with versions
ask: Scan all TCP ports on 10.0.0.5 and report service versions.
parts: nmap ~ -sV ~ -p- ~ 10.0.0.5
or: nmap ~ -p- ~ -sV ~ 10.0.0.5
extra: -sn :: It skips the port scan. ~ -O :: It guesses the operating system.
why: -p- covers all 65,535 ports and -sV asks each open one for its version. -sn would skip ports completely.
refs: Nmap Reference Guide

## chmod-key | command | C3.2 S4.1 C5.1 S2.5
title: Lock down a key file
ask: Make id_rsa readable and writable by its owner only.
parts: chmod ~ 600 ~ id_rsa
extra: 777 :: Everyone could read and change the key. ~ 644 :: Everyone could read the key. ~ chown :: It changes the owner, not the rights.
why: 6 is read and write for the owner. The two zeros give the group and everyone else nothing.
refs: NIST SP 800-53 AC-6

## dig-axfr | command | P2.2 P2.1
title: Ask for the whole zone
ask: Request a zone transfer of example.com from ns1.example.com.
parts: dig ~ axfr ~ example.com ~ @ns1.example.com
or: dig ~ @ns1.example.com ~ example.com ~ axfr
or: dig ~ @ns1.example.com ~ axfr ~ example.com
extra: mx :: It asks only for mail servers. ~ +short :: It only shortens the output.
why: The word axfr asks for a full copy of the zone. A well-configured server refuses strangers.
refs: MITRE ATT&CK T1590.002

## tcpdump-host | command | Y1.3 S4.9 P2.4
title: Record one host's DNS
ask: Capture DNS traffic for 10.0.2.31 on eth0 and save it to dns.pcap.
parts: tcpdump ~ -i eth0 ~ -w dns.pcap ~ host 10.0.2.31 and port 53
or: tcpdump ~ -w dns.pcap ~ -i eth0 ~ host 10.0.2.31 and port 53
extra: -r dns.pcap :: It reads a file instead of recording. ~ port 80 :: DNS uses port 53.
why: -i picks the interface and -w writes a file. -r would read one instead.
refs: tcpdump manual

## openssl-encrypt | command | S1.4 S3.3 C5.1
title: Encrypt a file
ask: Encrypt plan.txt to plan.enc with AES-256 and a key made from a password.
parts: openssl enc ~ -aes-256-cbc ~ -pbkdf2 ~ -in plan.txt ~ -out plan.enc
extra: -d :: It decrypts. ~ -md5 :: MD5 is a weak way to derive a key.
why: -pbkdf2 makes guessing the password slow. -d would decrypt instead.
refs: NIST SP 800-132

## ssh-allow | command | S4.5 C4.1 C4.2 S3.2
title: Admins only
ask: Allow SSH to this server only from the admin subnet 10.0.9.0/24.
parts: iptables ~ -A INPUT ~ -p tcp ~ --dport 22 ~ -s 10.0.9.0/24 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -s 10.0.9.0/24 ~ -p tcp ~ --dport 22 ~ -j ACCEPT
or: iptables ~ -A INPUT ~ -p tcp ~ -s 10.0.9.0/24 ~ --dport 22 ~ -j ACCEPT
extra: -j DROP :: It would block the traffic. ~ --dport 80 :: Port 80 is web traffic, not SSH.
why: The rule matches the source network and port 22, then accepts. It only limits access if a later rule drops everything else.
refs: NIST SP 800-41

## ps-failed | command | Y1.3 S4.9 P2.3 S4.4
title: Find failed sign-ins on Windows
ask: List failed sign-in events from the Security log.
parts: Get-WinEvent ~ -FilterHashtable ~ @{LogName='Security'; Id=4625}
extra: @{LogName='Security'; Id=4624} :: 4624 is a successful logon. ~ Get-Process :: It lists programs, not logons.
why: 4625 is a failed sign-in. 4624 is a successful one.
refs: MITRE ATT&CK T1110

## bash-sweep | command | P2.3 P4.10
title: Loop over a list
ask: Build a loop that checks port 443 on every address in hosts.txt.
parts: for h in $(cat hosts.txt); ~ do ~ nc -zv $h 443; ~ done
extra: while :: It starts a different kind of loop. ~ fi :: It closes an if, not a loop.
why: A for loop runs the check once per line. -z tests the port without sending data.
refs: Bash Reference Manual

## sudo-check | command | P4.4 P5.1
title: What can I run as root?
ask: List the commands the current user may run with sudo.
parts: sudo ~ -l
extra: -i :: It opens a root shell. ~ -u root :: It names the user to run as, which is root already.
why: -l lists your sudo rights without running anything. A loose entry is a common route to root.
refs: MITRE ATT&CK T1548.003

## smb-signing | command | P4.2 P5.2 P2.2
title: Which hosts can be relayed to?
ask: Check whether hosts in 10.0.0.0/24 require SMB signing.
parts: nmap ~ -p 445 ~ --script smb2-security-mode ~ 10.0.0.0/24
or: nmap ~ --script smb2-security-mode ~ -p 445 ~ 10.0.0.0/24
extra: -p 443 :: SMB listens on 445. ~ -sn :: It skips the ports, so the script cannot run.
why: SMB uses port 445. Hosts that do not require signing can be targets of a relay.
refs: MITRE ATT&CK T1557.001

## s3-private | command | C4.3 S3.1 P4.6 S4.1
title: Close a public bucket
ask: Block public access to the storage bucket named reports.
parts: aws s3api ~ put-public-access-block ~ --bucket reports ~ --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
extra: delete-bucket :: It removes the storage. ~ get-public-access-block :: It only shows the setting.
why: Settings like this are the customer's side of shared responsibility. Reading the setting would not change it.
refs: AWS S3 Block Public Access

## useradd-disable | command | C3.1 S4.6 C1.1
title: Someone left today
ask: Lock the Linux account tgomez without deleting its files.
parts: usermod ~ -L ~ tgomez
extra: userdel -r :: It deletes the account and its files, so evidence is lost. ~ -U :: It unlocks the account.
why: -L locks the password. Deleting the account with -r would also remove files that may be needed. SSH keys must be removed separately.
refs: NIST SP 800-53 AC-2

## build-risk-line | command | C1.2 S5.2 C2.1 Y2.4
title: Write the risk entry
ask: Build a register entry that says who, what and by when.
topic: risk-register
parts: Owner: sales director ~ Risk: old till software ~ Treatment: mitigate ~ Review: March 1
or: Risk: old till software ~ Owner: sales director ~ Treatment: mitigate ~ Review: March 1
extra: Owner: everyone :: If everyone owns it, nobody does. ~ Review: someday :: Without a date it is forgotten.
why: Each entry needs one accountable owner, a chosen treatment and a review date.

## build-policy-line | command | C1.3 S5.1 C2.1
title: Write a policy sentence
ask: Build a sentence that belongs in a policy, not in a guideline.
topic: policy
parts: All staff ~ must ~ lock their screens ~ when they leave their desks
extra: may consider :: This makes it optional, so it becomes a guideline. ~ press Windows and L :: That detail belongs in a procedure.
why: A policy states a duty. The exact keys belong in a procedure.

## build-control | command | C1.4 S1.1 P1.5
title: Name both halves
ask: Describe an alarm that sounds when a server room door is forced: what it is made of, then what it does.
topic: detective-control
parts: A physical control ~ that is detective
extra: that is preventive :: The alarm does not stop the door from opening. ~ A technical control :: It guards a door. The exam sorts it with physical safeguards.
why: Every control has a category and a function. Name the category first, then the function.

## build-ethics | command | C1.5
title: The four canons
ask: Put the ISC2 canons in their official order.
topic: isc2-code-of-ethics
parts: Protect society ~ Act honorably ~ Serve principals ~ Advance the profession
extra: Obey the employer first :: Serving principals comes third, after society and honor.
why: Society comes first and the profession last.

## build-backup-rule | command | C2.2 S3.4
title: The 3-2-1 rule
ask: Build the backup rule.
topic: 3-2-1-rule
parts: 3 copies ~ on 2 kinds of media ~ with 1 off site
extra: with 1 on the same disk :: One failure would take both. ~ on 1 kind of media :: One fault could ruin every copy.
why: Different media and a distant copy protect against different disasters.

## build-report-habit | command | C2.3 S5.6 S2.2
title: A message that feels wrong
ask: Build the safe response to a strange request for money.
topic: business-email-compromise
parts: Do not reply ~ Call a known number ~ Report the message
extra: Call the number in the email :: The attacker controls that number. ~ Forward it to friends :: That spreads the lure.
why: Verify through a channel that you already trust, then report it so others are protected.

## build-indicator | command | C2.4 Y4.1 Y4.2 S5.2
title: Write a useful measure
ask: Build a key risk indicator with a limit and an action.
topic: key-risk-indicator
parts: If overdue critical patches ~ rise above 20 ~ alert the risk owner ~ within one day
extra: tell nobody :: A warning that nobody hears changes nothing. ~ feel high :: A limit must be a number.
why: A good indicator has a measure, a threshold, an audience and a deadline.

## build-detection | command | C5.2 S4.4 Y1.5 S2.4 Y1.2 P4.3
title: Build a spraying alert
ask: Build a rule that catches one source trying many accounts.
topic: password-spraying
parts: WHEN one source address ~ fails to sign in to more than 20 accounts ~ within 10 minutes ~ THEN raise a high alert
extra: fails to sign in to 1 account :: One account and many tries is brute force, or a forgotten password. ~ THEN delete the logs :: You would destroy the evidence.
why: Spraying is wide and shallow, so count accounts, not tries.

## build-containment | command | C5.3 S4.8 Y3.2 Y3.3
title: The first ten minutes
ask: Build the opening steps for an infected laptop.
topic: containment
parts: Isolate from the network ~ Keep it powered on ~ Capture memory ~ Call the incident lead
or: Isolate from the network ~ Keep it powered on ~ Call the incident lead ~ Capture memory
extra: Reinstall the system :: Evidence is lost before anyone knows the cause. ~ Switch it off :: Memory disappears.
why: Stop the spread, keep the evidence and get help.

## build-change | command | C5.4 S1.3 S4.2
title: A complete change request
ask: Build a change request that could be approved.
topic: change-management
parts: What: update the firewall ~ Risk: VPN may drop ~ Test: passed in staging ~ Backout: restore saved settings
extra: Backout: hope for the best :: Without a way back, a failure becomes an outage. ~ Test: in production :: Staff and customers would find the faults.
why: Approvers need the change, the impact, proof that it was tested and a way back.

## build-test-line | command | C5.5 S5.5 P1.1 P1.2
title: Agree on the test rules
ask: Build one clear line for the rules of engagement.
topic: rules-of-engagement
parts: Test 10.10.5.0/24 ~ from 01:00 to 05:00 ~ without denial of service ~ and call the duty phone if anything fails
extra: and anything connected to it :: Connected is not the same as in scope. ~ whenever convenient :: Testing outside the agreed window is not authorized.
why: Targets, times, limits and a contact make a test safe and legal.

## build-zero-trust | command | S1.2 C4.2 Y1.1 S4.6
title: Build an access rule
ask: Build a zero trust rule for the payroll app.
topic: zero-trust
parts: ALLOW payroll staff ~ on managed devices ~ after MFA ~ to the payroll app only
extra: from the office network :: Location alone earns no trust. ~ to everything inside :: That gives far more than the task needs.
why: Check identity and device on each request, then grant only what is needed.

## build-actor | command | S2.1 Y1.4 Y3.1
title: Describe the attacker
ask: Research files were copied quietly for eleven months. Build the most likely profile.
topic: nation-state-actor
parts: A nation-state actor ~ with high resources ~ motivated by espionage
extra: An unskilled attacker :: Eleven quiet months need skill and patience. ~ motivated by quick profit :: There was no demand and no sale.
why: Patience, secrecy and research data point to espionage.

## build-query-fix | command | S2.3 P4.5 P1.5 S4.1
title: Fix the injection
ask: Build the safe way to look up a user.
topic: parameterized-query
parts: db.prepare( ~ "SELECT name FROM users WHERE id = ?" ~ ).run( ~ userId ~ )
extra: "SELECT name FROM users WHERE id = " + userId :: Joining input into the query is the flaw itself.
why: The question mark holds a place for data, so input can never become part of the command.

## build-patch-rule | command | S4.3 Y2.3 Y2.2 Y2.1 P4.1 P3.2
title: Set a patch deadline
ask: Build a rule for the most urgent findings.
topic: patch-management
parts: IF the flaw is being exploited ~ AND the system faces the internet ~ THEN fix within 48 hours ~ AND rescan to confirm
extra: THEN wait for the next yearly review :: It is already under attack. ~ AND close it without checking :: A fix that nobody verified may have failed.
why: Exposure and active use set the deadline. Rescanning proves the fix.

## build-guard-rail | command | S4.7 Y1.5 Y1.6
title: Give the robot limits
ask: Build a safe automation rule.
topic: guard-rails
parts: WHEN an endpoint alert is high ~ isolate the laptop ~ EXCEPT servers ~ AND ask an analyst to confirm
extra: AND delete the user's files :: It destroys work and evidence. ~ INCLUDING payment servers :: A false alarm would stop the business.
why: Act fast on what is reversible. Exclude what is critical and keep a person involved.

## build-contract | command | S5.3 S5.4 P1.1
title: Protect yourself in the contract
ask: Build a clause for a supplier that stores customer data.
topic: right-to-audit
parts: The supplier must ~ report a breach within 24 hours ~ and allow a yearly audit
extra: when convenient :: Without a deadline you may hear about it last. ~ may :: May makes it optional.
why: A useful clause is binding, has a deadline and lets you check.

## build-privacy | command | S5.4 S3.3 C1.1
title: Collect only what you need
ask: Build a fair privacy notice.
topic: privacy
parts: We collect your email ~ to send your receipt ~ and delete it after 12 months
extra: for any purpose :: People must know the purpose. ~ and keep it forever :: Keeping data longer than needed adds risk.
why: Say what, why and how long.

## build-audit-finding | command | S5.5 S5.1 P1.4 P3.2
title: Write a clear finding
ask: Build a finding that someone can act on.
topic: technical-findings
parts: 12 of 80 laptops ~ have no disk encryption ~ which breaks standard 4.2 ~ so enable it by June 30
extra: Security is bad :: It gives no evidence and no action.
why: State the evidence, the gap, the rule it breaks and the fix.

## build-exception | command | Y2.4 Y4.1 S5.2
title: An exception with an end
ask: Build an exception that a risk owner could sign.
topic: exception
parts: The MRI scanner cannot be patched ~ so it is isolated ~ approved by the clinic director ~ until March 31
extra: until further notice :: With no end date it will be forgotten. ~ approved by the scanner's user :: The risk owner must approve it.
why: An exception needs a reason, a compensating control, an owner and an expiry date.

## build-hunt | command | Y1.4 Y1.2 S4.8 Y3.1
title: Write a hunt hypothesis
ask: Build an idea that can be tested.
topic: hunt-hypothesis
parts: If an attacker uses scheduled tasks to stay, ~ new tasks will appear ~ on hosts outside the IT team ~ in the last 30 days
extra: We may be hacked :: It cannot be tested against data. ~ everywhere, for all time :: Without limits the search never ends.
why: A good hypothesis names a behavior, the data that shows it, a place and a time.

## build-ai-rule | command | Y1.6 S5.1 P1.4 C1.3
title: A rule for AI helpers
ask: Build a rule for using AI with client data.
topic: ai-data-exposure
parts: Use only approved tools ~ Remove names and secrets first ~ Check the answer against the logs
extra: Paste the full client report :: Sensitive data may be stored by the service. ~ Trust confident answers :: Confidence is not accuracy.
why: Control the tool, the input and the output.

## build-timeline | command | Y4.2 Y3.3 S4.9 C5.2
title: One line of a timeline
ask: Build an entry that another analyst could verify.
topic: incident-timeline
parts: 2026-05-04 09:14 UTC ~ laptop HR-07 ~ connected to 203.0.113.44 ~ (firewall log)
extra: around lunchtime :: Vague times cannot be matched with other sources. ~ (someone said so) :: Name a source that others can check.
why: Time with zone, what, where to, and the source.

## build-status-call | command | P1.2 Y4.2
title: The urgent call
ask: You found signs of a real intruder during a test. Build your message to the client.
topic: critical-finding-notification
parts: We paused testing ~ We found a web shell that is not ours ~ on web-02 at 11:20 ~ Please start your response plan
extra: We removed it for you :: That could destroy evidence. ~ Details are in the final report :: This cannot wait.
why: Say that you stopped, what you found, where and when, and what you need from them.

## build-method | command | P1.3 P4.1
title: Match the method
ask: Build the pairings: web app risks, then plant network, then attacker behavior.
topic: owasp-top-10
parts: OWASP Top 10 ~ Purdue Model ~ MITRE ATT&CK
extra: PTES :: PTES orders the phases of a test. ~ DREAD :: DREAD scores threats.
why: OWASP covers web risks, Purdue describes industrial layers and ATT&CK catalogs behavior.

## build-door-test | command | P3.3 S1.2 C1.4
title: Before you try the door
ask: Build the kit and plan for an approved physical test.
topic: tailgating
parts: Carry the signed letter ~ Note the cameras and guards ~ Enter behind a group ~ Record the time and place
extra: Force the lock :: Damage is rarely in the agreed rules. ~ Run if stopped :: Show the letter and stay calm.
why: The letter protects you. Records make the finding useful.

## hydra-ssh | command | P4.3 S2.4 P4.10
title: Test one login
ask: On an authorized test, try a word list against the SSH user ana on 10.10.5.14.
topic: hydra
parts: hydra ~ -l ana ~ -P words.txt ~ ssh://10.10.5.14
extra: -L ana :: The capital letter expects a file of names. ~ hashcat :: Hashcat cracks hashes offline.
why: A small -l is one login name. A capital -P is a file of passwords.

## capture-handshake | command | P4.7
title: Record the handshake
ask: On an authorized test, record channel 6 traffic for one access point into a file.
topic: aircrack-ng
parts: airodump-ng ~ -c 6 ~ --bssid AA:BB:CC:11:22:33 ~ -w capture ~ wlan0mon
extra: -r capture :: That reads a file instead of recording. ~ wlan0 :: The card must be in monitor mode, which wlan0mon shows.
why: Fix the channel and the access point, name the output file and use the monitor interface.

## build-pretext | command | P4.8 P1.1 S2.2
title: A pretext within limits
ask: Build an approved phone test.
topic: pretexting
parts: Call the help desk ~ as a new employee ~ ask for a password reset ~ stop if the agent refuses
extra: threaten the agent :: Causing distress is outside fair rules. ~ as a police officer :: Posing as police is illegal in many places.
why: A believable role, one clear goal and a stop rule keep the test safe.

## unpack-app | command | P4.9 S2.3 P3.1
title: Open the firmware
ask: Build the command that extracts the files hidden in a firmware image.
topic: binwalk
parts: binwalk ~ -e ~ router.bin
extra: ping :: It only checks whether a host answers. ~ -h :: That shows the help page.
why: Binwalk finds known file types in the image, and -e extracts them.

## pack-data | command | P5.3 P5.2
title: Stage the test files
ask: Build the command that packs the folder loot into one compressed file.
topic: data-staging
parts: tar ~ -czf ~ loot.tgz ~ loot/
extra: -xzf :: The x extracts instead of creating. ~ -tzf :: The t only lists the contents.
why: The letter c creates, z compresses and f names the file.

## remove-task | command | P5.4 P5.1 P4.4
title: Remove what you added
ask: Build the Windows command that deletes the test task UpdaterX without asking.
topic: artifact-cleanup
parts: schtasks ~ /delete ~ /tn UpdaterX ~ /f
or: schtasks ~ /delete ~ /f ~ /tn UpdaterX
extra: /create :: That would add a task. ~ /query :: That only shows it.
why: /tn names the task and /f skips the question. Then tick it off your clean-up list.
