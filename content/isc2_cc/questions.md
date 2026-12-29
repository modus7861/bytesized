## pick-factors | policy | C3.2 C1.1
title: Two real factors
ask: Which pairs count as multifactor authentication? Pick every correct one.
topic: C3.2
* Password and a code from a hardware token :: Something you know plus something you have.
- Password and a security question :: Both are something you know.
* Smart card and a fingerprint :: Something you have plus something you are.
- Two different passwords :: Twice the same factor is still one factor.
why: The factors must come from different categories: know, have or are.
refs: NIST SP 800-63B
src: cc 3.2

## infected-first | policy | C5.3
title: An infected laptop
ask: Malware is running on a laptop and you need evidence. What comes first?
topic: C5.3
* Disconnect it from the network and leave it on :: This stops the spread and keeps memory for analysis.
- Shut it down :: Memory is lost, along with the evidence in it.
- Reinstall the operating system :: That destroys evidence before you know what happened.
- Run a full antivirus scan and wait :: The malware can keep spreading while you wait.
why: Contain first, and preserve evidence while you do it.
refs: NIST SP 800-61
src: cc 5.3

## sod-pick | policy | C3.2 C1.5 C1.3
title: Who can pay whom?
ask: Which setups follow separation of duties? Pick every correct one.
topic: C3.2
* One person adds a supplier and another approves payments :: No one can finish the task alone.
- One person adds suppliers and pays them, and a camera watches :: The task is still in one pair of hands.
* A developer writes code and someone else releases it :: Two people are needed for a change to go live.
- Two people share one admin account :: Nobody can tell who did what.
why: A sensitive task should need two people, each under their own name.
refs: NIST SP 800-53 AC-5
src: cc 3.2

## hot-cold | policy | C2.2
title: Which standby site?
ask: Orders must be running again within 30 minutes. Which site fits?
topic: C2.2
* A hot site with live data :: Ready almost at once.
- A warm site with some equipment :: Usually takes hours or days.
- A cold site with power and space :: Takes days or weeks to equip.
- A contract to buy servers when needed :: Delivery alone takes longer than that.
why: The recovery time objective picks the site. Thirty minutes needs one that is already running.
refs: NIST SP 800-34
src: cc 2.2

## chmod-key | command | C3.2 C5.1
title: Lock down a key file
ask: Make id_rsa readable and writable by its owner only.
topic: C3.2
parts: chmod ~ 600 ~ id_rsa
extra: 777 :: Everyone could read and change the key. ~ 644 :: Everyone could read the key. ~ chown :: It changes the owner, not the rights.
why: 6 is read and write for the owner. The two zeros give the group and everyone else nothing.
refs: NIST SP 800-53 AC-6
src: cc 3.2

## s3-private | command | C4.3
title: Close a public bucket
ask: Block public access to the storage bucket named reports.
topic: C4.3
parts: aws s3api ~ put-public-access-block ~ --bucket reports ~ --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
extra: delete-bucket :: It removes the storage. ~ get-public-access-block :: It only shows the setting.
why: Settings like this are the customer's side of shared responsibility. Reading the setting would not change it.
refs: AWS S3 Block Public Access
src: cc 4.3

## useradd-disable | command | C3.1 C1.1
title: Someone left today
ask: Lock the Linux account tgomez without deleting its files.
topic: C3.1
parts: usermod ~ -L ~ tgomez
extra: userdel -r :: It deletes the account and its files, so evidence is lost. ~ -U :: It unlocks the account.
why: -L locks the password. Deleting the account with -r would also remove files that may be needed. SSH keys must be removed separately.
refs: NIST SP 800-53 AC-2
src: cc 3.1

## build-risk-line | command | C1.2 C2.1
title: Write the risk entry
ask: Build a register entry that says who, what and by when.
topic: risk-register
parts: Owner: sales director ~ Risk: old till software ~ Treatment: mitigate ~ Review: March 1
order: any
extra: Owner: everyone :: If everyone owns it, nobody does. ~ Review: someday :: Without a date it is forgotten.
why: Each entry needs one accountable owner, a chosen treatment and a review date.
src: cc 1.2

## build-policy-line | command | C1.3 C2.1
title: Write a policy sentence
ask: Build a sentence that belongs in a policy, not in a guideline.
topic: policy
parts: All staff ~ must ~ lock their screens ~ when they leave their desks
extra: may consider :: This makes it optional, so it becomes a guideline. ~ press Windows and L :: That detail belongs in a procedure.
why: A policy states a duty. The exact keys belong in a procedure.
src: cc 1.3

## build-control | command | C1.4
title: Name both halves
ask: Describe an alarm that sounds when a server room door is forced: what it is made of, then what it does.
topic: detective-control
parts: A physical control ~ that is detective
extra: that is preventive :: The alarm does not stop the door from opening. ~ A technical control :: It guards a door. The exam sorts it with physical safeguards.
why: Every control has a category and a function. Name the category first, then the function.
src: cc 1.4

## build-ethics | command | C1.5
title: The four canons
ask: Put the ISC2 canons in their official order.
topic: isc2-code-of-ethics
parts: Protect society ~ Act honorably ~ Serve principals ~ Advance the profession
extra: Obey the employer first :: Serving principals comes third, after society and honor.
why: Society comes first and the profession last.
src: cc 1.5

## build-backup-rule | command | C2.2
title: The 3-2-1 rule
ask: Build the backup rule.
topic: 3-2-1-rule
parts: 3 copies ~ on 2 kinds of media ~ with 1 off site
order: any
extra: with 1 on the same disk :: One failure would take both. ~ on 1 kind of media :: One fault could ruin every copy.
why: Different media and a distant copy protect against different disasters.
src: cc 2.2

## build-report-habit | command | C2.3
title: A message that feels wrong
ask: Build the safe response to a strange request for money.
topic: C2.3
parts: Do not reply ~ Call a known number ~ Report the message
order: any
extra: Call the number in the email :: The attacker controls that number. ~ Forward it to friends :: That spreads the lure.
why: Verify through a channel that you already trust, then report it so others are protected.
src: cc 2.3

## build-indicator | command | C2.4
title: Write a useful measure
ask: Build a key risk indicator with a limit and an action.
topic: key-risk-indicator
parts: If overdue critical patches ~ rise above 20 ~ alert the risk owner ~ within one day
extra: tell nobody :: A warning that nobody hears changes nothing. ~ feel high :: A limit must be a number.
why: A good indicator has a measure, a threshold, an audience and a deadline.
src: cc 2.4

## build-containment | command | C5.3
title: The first ten minutes
ask: Malware is active on a laptop, and evidence is needed. Build the opening steps in order.
topic: containment
parts: Isolate from the network ~ Keep it powered on ~ Capture memory ~ Call the incident lead
or: Isolate from the network ~ Keep it powered on ~ Call the incident lead ~ Capture memory
extra: Reinstall the system :: Evidence is lost before anyone knows the cause. ~ Switch it off :: Memory disappears.
why: Stop the spread, keep the evidence and get help.
src: cc 5.3

## build-change | command | C5.4
title: A complete change request
ask: Build a change request that could be approved.
topic: change-management
parts: What: update the firewall ~ Risk: VPN may drop ~ Test: passed in staging ~ Backout: restore saved settings
order: any
extra: Backout: fix it if it breaks :: Without a prepared way back, a failure becomes an outage. ~ Test: in production :: Staff and customers would find the faults.
why: Approvers need the change, the impact, proof that it was tested and a way back.
src: cc 5.4

## build-test-line | command | C5.5
title: Agree on the test rules
ask: Build one clear line for the rules of engagement.
topic: C5.5
parts: Test 10.10.5.0/24 ~ from 01:00 to 05:00 ~ without denial of service ~ and call the duty phone if anything fails
order: any
extra: and anything connected to it :: Connected is not the same as in scope. ~ whenever convenient :: Testing outside the agreed window is not authorized.
why: Targets, times, limits and a contact make a test safe and legal.
src: cc 5.5

## port-https | fill | C4.1
title: Secure web port
ask: Complete the rule so visitors can reach the site over HTTPS.
topic: C4.1
text: allow tcp from any to web-01 port ___
accept: 443
hint: One number
why: HTTPS uses TCP port 443. Plain HTTP uses 80.
refs: IANA Port Numbers
src: cc 4.1

## port-ssh | fill | C4.1
title: Remote shell port
ask: Complete the rule so admins can use SSH.
topic: C4.1
text: allow tcp from 10.0.9.0/24 to srv-01 port ___
accept: 22
hint: One number
why: SSH uses TCP port 22. Telnet, which sends everything unprotected, uses 23.
refs: IANA Port Numbers
src: cc 4.1

## port-rdp | fill | C4.1
title: Block remote desktop
ask: Complete the rule that blocks Remote Desktop from the internet.
topic: C4.1
text: deny tcp from internet to any port ___
accept: 3389
hint: One number
why: Remote Desktop uses TCP port 3389. Open to the internet, it is a frequent target for password attacks.
refs: MITRE ATT&CK T1021.001
src: cc 5.6

## sle-math | fill | C1.2
title: One bad day
ask: An asset is worth $50,000. A flood would destroy 40% of it. Work out the SLE.
topic: C1.2
text: SLE = $___
accept: 20000; 20,000; $20,000
hint: A number
why: SLE is asset value times exposure factor: 50,000 x 0.4 = 20,000.
refs: NIST SP 800-30
src: cc 1.2

## cidr-size | fill | C4.2 C4.1
title: How big is the subnet?
ask: The scope lists 10.0.4.0/24. How many usable host addresses is that?
topic: C4.2
text: 10.0.4.0/24 has ___ usable host addresses
accept: 254
hint: A number
why: A /24 has 256 addresses. The network and broadcast addresses are not used for hosts.
refs: RFC 4632
src: cc 4.2

## scan-noise | log | C4.1 C5.2
title: Knocking on every door
ask: Mark the lines that show a port scan.
topic: C4.1
* DENY tcp 192.0.2.50 to 10.0.1.5:21 :: One source, first port.
* DENY tcp 192.0.2.50 to 10.0.1.5:22 :: Same source, next port.
* DENY tcp 192.0.2.50 to 10.0.1.5:23 :: Same source, next port again.
- ALLOW tcp 10.0.3.9 to 10.0.1.5:443 :: A normal web connection from another host.
* DENY tcp 192.0.2.50 to 10.0.1.5:25 :: The same source keeps going.
why: One address tries port after port on the same host. The allowed web connection is normal use.
refs: MITRE ATT&CK T1046
src: cc 4.1

## leaver-account | log | C3.1 C2.1 C1.1
title: Still signing in
ask: Today is June 20. Mark the accounts that should already be disabled.
topic: C3.1
- a.cruz active last sign-in June 20 :: A current employee.
* t.gomez left May 31 last sign-in June 18 :: Left weeks ago and signed in after leaving.
- k.uy on leave, returns July 1 last sign-in June 2 :: On leave, and the account was not used during it.
* temp-audit contract ended April 30 last sign-in June 19 :: The contract ended and the account still works.
why: Two people have left, yet their accounts were used this week. Leave is not leaving, so k.uy can stay, though some organizations suspend it.
refs: NIST SP 800-53 AC-2
src: cc 3.1

## backup-check | log | C2.2 C2.4
title: Will the copies save us?
ask: The goal is to lose at most 24 hours of data. Mark the results that put that at risk.
topic: C2.2
- Mon 01:00 full backup completed, test restore passed :: Completed and proven by a restore.
* Tue 01:00 backup failed, disk full :: No copy was made this day.
* Wed 01:00 backup failed, disk full :: A second day without a copy, so the gap passes 24 hours.
- Thu 01:00 backup completed, test restore passed :: Completed and proven again.
why: After two failed nights, the newest good copy on Wednesday was more than 48 hours old. That is double the recovery point objective.
refs: NIST SP 800-34
src: cc 2.2

## badge-pair | log | C1.4 C5.5
title: Two bodies, one badge
ask: Mark the events that suggest someone followed another person in.
topic: C1.4
- 08:01 LOBBY badge 2207 granted, 1 person :: One badge, one person.
* 08:03 LOBBY badge 3110 granted, 2 people :: One badge, two people.
- 08:05 LOBBY badge 1984 granted, 1 person :: One badge, one person.
* 12:40 LAB badge 2207 door held 35 s, 2 people :: The door was held long enough for a second person.
why: One badge should let in one person. The second person at each door never identified themselves.
refs: NIST SP 800-53 PE-3
src: cc 1.4

## register-review | log | C1.2
title: Risks nobody chose
ask: Mark the register entries that are not really being managed.
topic: risk-register
- R-04 web outage, owner: sales director, mitigate, due March 1 :: It has an owner, a treatment and a date.
* R-07 old till software, owner: none, no treatment :: Nobody is accountable, so nobody will act.
- R-09 flood, owner: facilities, transferred by insurance :: Sharing the cost is a valid treatment.
* R-11 shared admin login, noted in 2023, never reviewed :: An ignored risk is not an accepted one.
why: A managed risk has an owner, a chosen treatment and a review date.
src: cc 1.2

## must-or-may | log | C1.3 C2.1
title: Must or may?
ask: Mark the lines that staff are free to ignore.
topic: guideline
- All laptops must use full-disk encryption :: Must makes it mandatory, so this is a policy or standard.
* Consider a passphrase made of four random words :: Consider is advice. This is a guideline.
- Step 3: set the screen lock to 5 minutes :: A numbered step belongs to a procedure, which is mandatory.
* We suggest closing apps you do not use :: Suggest leaves it to judgment.
why: Guidelines recommend. Policies, standards and procedures require.
src: cc 1.3

## ethics-inbox | log | C1.5
title: Requests at work
ask: You hold an ISC2 certification. Mark the requests that would break the code of ethics.
topic: isc2-code-of-ethics
- Please review our backup plan by Friday :: Competent service to an employer is part of the code.
* Sign the audit even though you did not check the logs :: That is dishonest, whoever asks.
* Can you share the exam questions you remember? :: Sharing real questions harms the profession.
- Can you speak at the school's safety day? :: Teaching the public supports the common good.
why: The code asks for honesty, service, protection of society and care for the profession.
src: cc 1.5

## rights-review | log | C3.2 C3.1
title: Too much access
ask: Mark the accounts that break least privilege or separation of duties.
topic: separation-of-duties
- a.cruz, HR clerk: read HR files :: The right matches the job.
* b.lim, buyer: create supplier, approve payment :: One person can finish a sensitive task alone.
* c.tan, intern: domain administrator :: Far more than the job needs.
- d.ong, auditor: read logs :: An auditor needs to read, not to change.
why: Give the minimum, and split tasks that could hide fraud.
src: cc 3.2

## zone-crossing | log | C4.2
title: Who crossed the line?
ask: The web server in the DMZ may reach only the database on port 5432. Mark the traffic that breaks the design.
topic: network-segmentation
- web-01 to db-01 port 5432 allowed :: This is the one path the design allows.
* web-01 to hr-files port 445 allowed :: A public server has no reason to reach HR files.
- internet to web-01 port 443 allowed :: Visitors are meant to reach the web server.
* web-01 to dc-01 port 3389 allowed :: Remote desktop from the DMZ to a domain controller is a direct way in.
why: Zones only help when the rules between them allow nothing extra.
src: cc 4.2

## response-notes | log | C5.3
title: What went wrong here?
ask: This is the log of a response to malware on a laptop. Mark the steps that hurt it.
topic: containment
- 09:10 Laptop disconnected from the network :: Containing first stops the spread.
* 09:12 Laptop switched off to be safe :: Memory was lost, and evidence with it.
- 09:20 Incident lead called :: Early escalation is right.
* 09:40 Disk wiped before a copy was made :: The cause can no longer be found.
why: Contain, preserve, then clean. The order protects both the business and the evidence.
src: cc 5.3

## vital-signs | log | C2.4 C2.2
title: Early warnings
ask: This is one month of security measures. Mark the numbers that warn of growing risk.
topic: key-risk-indicator
* Overdue critical patches: 12, then 25, then 41 :: The trend is climbing before anything happens.
- Training completed: 96 percent, target 95 :: Performance is on target.
* Failed admin logins: 30 a week, now 900 :: A sharp change is an early warning.
- Restore tests passed: 12 of 12 :: The control works.
why: A key risk indicator warns that exposure is rising. Direction matters more than one value.
src: cc 2.4

## tcp-close | sequence | C4.1
title: Starting a TCP connection
ask: Put the TCP handshake in order.
topic: C4.1
1. The client sends SYN
2. The server replies with SYN-ACK
3. The client sends ACK
4. Data is exchanged
why: A SYN scan stops after step 2, so the connection never completes.
refs: RFC 9293
src: cc 4.1

## risk-steps | sequence | C1.2 C2.1
title: From worry to decision
ask: A manager reports that the old till software may fail. Put the steps of handling this risk in order.
topic: C1.2
1. Identify it
2. Judge its likelihood and impact
3. Decide how to treat it
4. Put the treatment in place
5. Keep watching it
why: You cannot choose a treatment before you know how big the risk is.
refs: NIST SP 800-30
src: cc 1.2

## account-life | sequence | C3.1
title: The life of an account
ask: Follow one employee's account from the first day until after they leave. Put the stages in order.
topic: C3.1
1. A manager requests access
2. The account is created with the role's rights
3. Access is reviewed while it is in use
4. The account is disabled on the last day
5. It is deleted after the retention period
why: Disable first and delete later, in case records are needed.
refs: NIST SP 800-53 AC-2
src: cc 3.1

## control-timeline | sequence | C1.4
title: Controls around one break-in
ask: Put the controls in the order in which they act.
topic: corrective-control
1. A warning sign discourages the visitor
2. A locked door blocks the first attempt
3. An alarm reports that the door was forced
4. The lock is replaced and the gap is closed
why: Deterrent, preventive, detective, then corrective.
src: cc 1.4

## access-decision | sequence | C3.2
title: From request to access
ask: Put the steps of one access decision in order.
topic: authorization
1. The user states who they are
2. The user proves it with two factors
3. The system checks role and conditions
4. Access is granted to one resource
5. The action is recorded
why: Identify, authenticate, authorize, then account for it.
src: cc 3.2

## cloud-move | sequence | C4.3
title: Moving to the cloud
ask: A clinic moves its booking system to a cloud provider. Put a careful move in order.
topic: shared-responsibility-model
1. Classify the data that will move
2. Choose the service and deployment model
3. Agree who secures what
4. Set up identities and access
5. Move the data and monitor it
why: Know the data and the duties before anything moves.
src: cc 4.3

## culture-check | log | C2.3
title: Healthy security culture?
ask: Mark the notes that would make staff hide their mistakes.
topic: security-culture
- The director finishes the same phishing course as everyone else :: Leaders who follow the rules set the tone.
* Anyone who clicks a bad link is named in the weekly email :: Shame teaches people to stay quiet.
- Staff who report a strange message get a thank-you note :: Recognition brings more reports.
* A lost laptop leads to a pay cut :: People will wait and hope before they report the next one.
why: Blame-free reporting surfaces problems while they are still small.
src: cc 2.3

## build-wifi-rule | command | C4.1
title: Choose the office Wi-Fi
ask: Build the setup that gives each employee a separate login.
topic: 802-1x
parts: Use WPA3 in enterprise mode ~ with 802.1X at the access point ~ and a RADIUS server ~ that checks each account
extra: and one password on a poster :: A shared password cannot be withdrawn from one person. ~ and no encryption indoors :: Radio waves do not stop at the wall.
why: Enterprise mode checks every person, so one account can be removed without changing the rest.
src: cc 4.1

## build-vlan-rule | command | C4.2
title: Rule between two zones
ask: Write the rule for traffic from the public web zone to the inside.
topic: network-segmentation
parts: FROM the screened subnet ~ TO the database zone ~ ALLOW only the database port ~ DENY and log the rest
extra: ALLOW everything on weekdays :: Attackers work on weekdays too. ~ TO every internal zone :: A web server needs one place, not all of them.
why: A zone helps only when the rule at its gateway names what may cross.
src: cc 4.2

## cloud-duty | log | C4.3
title: Whose job in the cloud?
ask: Your company rents software as a service. Mark the tasks that stay with your company.
topic: shared-responsibility-model
* Remove the account of a person who left :: Users and access always belong to the customer.
- Patch the operating system under the service :: With software as a service, the provider does this.
* Decide which files may be shared outside :: The customer decides how its data is used.
- Replace a failed disk in the data center :: The provider runs the hardware.
why: Whatever the service model, data and identities remain the customer's job.
src: cc 4.3

## data-state | log | C5.1
title: Which state is this?
ask: Mark the lines about data at rest.
topic: data-at-rest
* A backup tape lies in a locked cabinet :: It is stored and not moving.
- A payment travels from a shop to its bank :: That is data in transit.
* A customer list sits on a laptop drive :: Stored data is at rest, and full-disk encryption protects it.
- A program adds up salaries in memory :: That is data in use.
why: Name the state first, because each one needs its own protection.
src: cc 5.1

## build-triage | command | C5.2
title: From log line to action
ask: Build a triage note for a new alert.
topic: alert-triage
parts: Confirm the alert is real ~ rate its impact ~ look for related events ~ escalate or close with a reason
extra: delete the log to save space :: The log is the evidence. ~ close it because it is Friday :: The day does not change the risk.
why: Triage decides what matters and records why, so the next person can follow it.
src: cc 5.2

## retire-list | log | C5.4
title: Ready to leave the building?
ask: Mark the retired items that are not ready for disposal.
topic: data-sanitization
- Hard drive, overwritten, certificate filed :: The data was removed, and there is proof.
* Laptop, files moved to the recycle bin :: Deleting files leaves the data behind.
* Solid-state drive, degaussed only :: A magnetic field does nothing to this kind of drive.
- Tape, shredded and logged :: Physical destruction finishes the job.
why: The method must fit the media, and someone must record it.
src: cc 5.4
