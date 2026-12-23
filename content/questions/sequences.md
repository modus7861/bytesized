## tls-order | sequence | S1.4 C4.1 S3.3
title: Opening a secure connection
ask: Put the main steps of a TLS connection in order.
1. The browser says hello and lists what it supports
2. The server sends its certificate
3. The browser checks the certificate
4. Both sides agree on a session key
5. Encrypted data starts to flow
why: Trust comes first, then a shared key, then the data.
refs: RFC 8446

## phish-response | sequence | S4.8 Y3.2 C5.3 Y1.5
title: A user clicked the link
ask: A user entered their password on a fake page. Put the response in order.
1. Confirm the report and find the affected account
2. End its sessions and reset the password
3. Remove the message from every mailbox
4. Check what the account did since the click
5. Add a detection and share what was learned
why: Stop the attacker's access first, then limit the spread, then find out what happened.
refs: NIST SP 800-61

## patch-cycle | sequence | S4.3 S1.3 Y2.3 S2.5 C5.4
title: Patching without surprises
ask: Put a patch rollout in order.
1. Learn that a patch is available
2. Rank it by risk
3. Test it on a few machines
4. Roll it out to the rest
5. Scan to confirm it worked
why: Testing comes before the wide rollout, and proof comes last.
refs: NIST SP 800-40

## tcp-close | sequence | C4.1 P2.4
title: Starting a TCP connection
ask: Put the TCP handshake in order.
1. The client sends SYN
2. The server replies with SYN-ACK
3. The client sends ACK
4. Data is exchanged
why: A SYN scan stops after step 2, so the connection never completes.
refs: RFC 9293

## evidence-order | sequence | Y3.3 S4.8 S4.9
title: What disappears first?
ask: Put the evidence in the order you should collect it.
1. Memory and running processes
2. Temporary files
3. The hard disk
4. Archived backups
why: Start with what vanishes soonest. This is the order of volatility.
refs: RFC 3227

## risk-steps | sequence | C1.2 S5.2 C2.1
title: From worry to decision
ask: Put the steps of handling a risk in order.
1. Identify it
2. Judge its likelihood and impact
3. Decide how to treat it
4. Put the treatment in place
5. Keep watching it
why: You cannot choose a treatment before you know how big the risk is.
refs: NIST SP 800-30

## relay-steps | sequence | P4.2 P5.2
title: How a relay works
ask: Put the steps of an NTLM relay in order.
1. A victim's computer looks for a name that does not exist
2. The attacker answers as that name
3. The victim sends its sign-in attempt
4. The attacker passes it to another server
5. The server opens a session for the attacker
why: No password is cracked. Requiring SMB signing breaks step 4.
refs: MITRE ATT&CK T1557.001

## ssrf-steps | sequence | P4.6 P4.5
title: From picture to cloud keys
ask: Put this attack in order.
1. Find a feature that fetches a web address
2. Give it the internal metadata address
3. Read the temporary keys in the reply
4. Use the keys to list what the role can do
5. Report the impact without copying customer data
why: The server reaches an address that you cannot. A narrow role would limit step 4.
refs: MITRE ATT&CK T1552.005

## report-order | sequence | P1.4 Y4.1 Y4.2
title: A report people finish
ask: Put the parts of a test report in the usual order.
1. Executive summary
2. Scope and method
3. Findings with evidence
4. Recommended fixes
5. Appendix with raw output
why: Readers with the least time come first. Raw detail goes last.
refs: PTES Reporting

## engagement-close | sequence | P5.4 P1.2
title: Packing up
ask: Put the end of an engagement in order.
1. Save and protect the evidence
2. Remove tools and test accounts
3. Undo changed settings
4. Confirm the result with the client
5. Destroy client data on the agreed date
why: Save the proof before you remove anything, and keep the data only as long as agreed.
refs: PTES Post Exploitation

## wifi-steps | sequence | P4.7
title: Testing a Wi-Fi passphrase
ask: With permission, put the steps in order.
1. Survey nearby networks
2. Pick the in-scope access point
3. Wait for a device to reconnect, or make one reconnect
4. Record the handshake
5. Try a word list offline
why: The guessing happens away from the network, so no lockout can stop it.
refs: NIST SP 800-115

## account-life | sequence | C3.1 S4.6 S5.1
title: The life of an account
ask: Put the stages in order.
1. A manager requests access
2. The account is created with the role's rights
3. Access is reviewed while it is in use
4. The account is disabled on the last day
5. It is deleted after the retention period
why: Disable first and delete later, in case records are needed.
refs: NIST SP 800-53 AC-2

## control-timeline | sequence | C1.4 S1.1 P1.5
title: Controls around one break-in
ask: Put the controls in the order in which they act.
topic: corrective-control
1. A warning sign discourages the visitor
2. A locked door blocks the first attempt
3. An alarm reports that the door was forced
4. The lock is replaced and the gap is closed
why: Deterrent, preventive, detective, then corrective.

## access-decision | sequence | C3.2 S4.6 S1.2
title: From request to access
ask: Put the steps of one access decision in order.
topic: authorization
1. The user states who they are
2. The user proves it with two factors
3. The system checks role and conditions
4. Access is granted to one resource
5. The action is recorded
why: Identify, authenticate, authorize, then account for it.

## cloud-move | sequence | C4.3 S3.1
title: Moving to the cloud
ask: Put a careful move in order.
topic: shared-responsibility-model
1. Classify the data that will move
2. Choose the service and deployment model
3. Agree who secures what
4. Set up identities and access
5. Move the data and monitor it
why: Know the data and the duties before anything moves.

## actor-campaign | sequence | S2.1 Y1.4 S2.4 S2.3
title: A ransomware business
ask: Put a criminal campaign in order.
topic: organized-crime
1. Buy access to a company from another criminal
2. Look around and gain higher rights
3. Copy valuable files
4. Encrypt the systems
5. Demand payment twice: to unlock and to stay silent
why: Copying before encrypting is what makes double extortion possible.

## update-poison | sequence | S2.3 S2.2 S5.3
title: How an update turns bad
ask: Put the supply chain attack in order.
topic: malicious-update
1. The attacker breaks into the software maker
2. Harmful code is added to the next release
3. The release is signed as usual
4. Customers install the trusted update
5. The hidden code calls the attacker
why: The signature is real, which is why customers cannot see the problem.

## mail-check | sequence | S4.5 S2.2 Y1.3
title: Checking a message
ask: Put the checks on an incoming email in order.
topic: dmarc
1. The gateway receives the message
2. SPF checks the sending server
3. DKIM checks the signature
4. DMARC applies the domain's policy
5. The message is delivered, quarantined or rejected
why: DMARC needs the results of SPF and DKIM before it can decide.

## beacon-case | sequence | Y1.2 Y1.3 S4.4
title: From odd traffic to a case
ask: Put the investigation in order.
topic: beaconing
1. Notice a connection that repeats every 60 seconds
2. Compare it with the normal baseline
3. Find the program that makes it
4. Check the address in threat intelligence
5. Open a case with the evidence
why: Confirm that it is unusual, find its source, add context, then escalate.

## safe-scan | sequence | Y2.1 S4.3 P3.1 P4.9
title: Scanning a fragile network
ask: Put a careful scan in order.
topic: passive-scan
1. List what is on the network
2. Listen passively first
3. Agree a window with the operators
4. Scan one test device
5. Scan the rest slowly and watch for faults
why: Fragile equipment can crash, so learn quietly and widen step by step.

## fix-for-good | sequence | P1.5 Y2.3 P4.5
title: Fix the cause
ask: Put the repair of an injection flaw in order.
topic: parameterized-query
1. Block the attack pattern at the web firewall
2. Rewrite the query with parameters
3. Test the page again
4. Search the code for the same mistake
5. Add a code scan to every release
why: Buy time today, fix the cause, prove it, then stop it from coming back.

## app-unpack | sequence | P4.9 P3.1
title: Testing a mobile app
ask: Put the work in order.
topic: mobile-app-reverse-engineering
1. Confirm that the app is in scope
2. Unpack the installation file
3. Search it for keys and addresses
4. Run it on a test phone and watch its traffic
5. Check what it stores on the device
why: Read the package first, then watch the app run.
