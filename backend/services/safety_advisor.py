def get_safety_guidance(category: str, risk_level: str) -> dict:
    base_security = [
        "Enable app-based Two-Factor Authentication (2FA) on your email and social accounts.",
        "Review active login sessions and revoke unrecognized devices.",
        "Set personal profiles to private and hide friend/follower lists from public view.",
    ]

    support_resources = [
        {
            "name": "Cyber Civil Rights Initiative (CCRI)",
            "description": "24/7 crisis helpline & resources for online abuse and non-consensual content.",
            "url": "https://cybercivilrights.org",
        },
        {
            "name": "OnlineSOS",
            "description": "Practical action plans and legal/security guides for online harassment.",
            "url": "https://onlinesos.org",
        },
        {
            "name": "Access Now Digital Security Helpline",
            "description": "Free rapid-response digital security assistance for individuals at risk.",
            "url": "https://www.accessnow.org/help/",
        },
    ]

    guidance_map = {
        "Threats": {
            "immediate_actions": [
                "Do not reply or engage with the sender—engagement can escalate hostility.",
                "Save this message and a full-screen screenshot (showing username, URL, and timestamp) into EvidenceVault immediately.",
                "Notify a trusted friend, family member, or campus/workplace security officer.",
                "If the threat involves immediate physical harm, contact local emergency services.",
            ],
            "block_vs_restrict_advice": (
                "Consider 'Restricting' or 'Muting' rather than immediately blocking if you need to continue "
                "collecting evidence of escalating threats without alerting the sender. Block immediately if seeing messages causes distress."
            ),
            "account_security_tips": [
                "Remove your home address, phone number, and workplace from public bios and data-broker sites.",
                "Turn off live location sharing across Snapchat, Instagram, WhatsApp, and Find My.",
            ] + base_security,
        },
        "Stalking-related language": {
            "immediate_actions": [
                "Audit recent photos and stories for background landmarks, street signs, or reflection clues.",
                "Document every repeated contact attempt or newly created burner account in a single EvidenceVault timeline.",
                "Avoid posting real-time locations; delay posting photos until after you have left a venue.",
            ],
            "block_vs_restrict_advice": (
                "Stalkers frequently create new accounts when blocked. Muting or restricting keeps their messages "
                "contained in a separate folder where you can log patterns without triggering burner-account creation."
            ),
            "account_security_tips": [
                "Check your phone for unfamiliar shared calendars, AirTags/trackers, or unauthorized app permissions.",
                "Change your primary email and iCloud/Google account passwords from a clean device.",
            ] + base_security,
        },
        "Sexual harassment": {
            "immediate_actions": [
                "Capture screenshots showing the sender's profile handle and unsolicited messages before they unsend them.",
                "Use the platform's in-app reporting tool under 'Sexual Harassment / Unwanted Sexual Content'.",
                "Adjust message request settings so non-followers cannot send media attachments.",
            ],
            "block_vs_restrict_advice": (
                "Blocking is typically recommended once evidence is captured, as unsolicited explicit messaging "
                "rarely stops without hard boundaries."
            ),
            "account_security_tips": base_security,
        },
        "Cyberbullying": {
            "immediate_actions": [
                "Mute notifications and filter offensive keywords in your comment/DM settings.",
                "Preserve harmful posts in EvidenceVault before the poster deletes them.",
                "Reach out to a trusted peer, counselor, or moderator if bullying involves a school or workplace group.",
            ],
            "block_vs_restrict_advice": (
                "Use 'Restrict' on platforms like Instagram so their comments are only visible to them, "
                "preventing public humiliation while keeping a record."
            ),
            "account_security_tips": base_security,
        },
        "Harassment": {
            "immediate_actions": [
                "Document repeated hostile messages in EvidenceVault to establish a clear pattern.",
                "Report the account for targeted harassment and filter out DMs from unknown accounts.",
                "Take a step back from notifications and lean on trusted support.",
            ],
            "block_vs_restrict_advice": (
                "Restricting or muting stops notifications immediately without notifying the sender; "
                "block once you have saved any needed screenshots."
            ),
            "account_security_tips": base_security,
        },
        "Non-abusive": {
            "immediate_actions": [
                "No immediate threat detected. If subtle context makes you uncomfortable, trust your instincts and save a record.",
            ],
            "block_vs_restrict_advice": (
                "You always remain in control—you can mute, restrict, or block any account at any time regardless of AI classification."
            ),
            "account_security_tips": base_security,
        },
    }

    selected = guidance_map.get(category, guidance_map["Harassment"])
    return {
        "immediate_actions": selected["immediate_actions"],
        "block_vs_restrict_advice": selected["block_vs_restrict_advice"],
        "account_security_tips": selected["account_security_tips"],
        "support_resources": support_resources,
    }