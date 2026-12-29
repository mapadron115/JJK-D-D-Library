/* Shared by dossiers, Codex and builder. A linked figure is a search alias of one study path. */
(function (w) {
  'use strict';
  const migrations = w.TECHNIQUE_MIGRATIONS || {};
  const own = (o, name) => o && Object.prototype.hasOwnProperty.call(o,name) ? o[name] : undefined;
  const resolve = id => own(migrations.redirects,id) || id;
  // Player-facing rules for standalone figures. Keep the imported catalog intact.
  // Match by ability name so reordering or adding features cannot shift rulings.
  const displayRules = {
    "cleopatra": {
      "Terms": {
        "text": "As a bonus action, spend 1 CE to offer a bargain to one creature that can hear and understand you. Magical translation can provide understanding. State one available benefit and one specific, observable condition that the creature can fulfill within 1 hour. The creature can freely accept or decline. Accepting the bargain immediately grants its benefit and binds the creature to its condition for 1 hour or until the condition is fulfilled. A creature that willingly violates an accepted condition triggers Poison Rider. Declining a bargain has no consequence. A creature that cannot hear you is immune to your bargain features. Your technique save DC equals 8 + proficiency bonus (PB) + Charisma modifier."
      },
      "Opening Terms": {
        "text": "Choose one benefit when offering Terms. Restoration. The creature regains 1d8 + your Charisma modifier hit points. A creature can benefit from Restoration only once per short or long rest. Protection. The creature gains 1d8 + your Charisma modifier temporary hit points. Opportunity. The creature gains advantage on its next attack roll, ability check, or saving throw made within 1 hour."
      },
      "Court of Asps": {
        "text": "30-foot aura. 1 minute. At level 20, the aura stays active while you have CE. Enemies in the aura have disadvantage on saves against being charmed or frightened. Allies have advantage on Charisma checks.\n\nWhile Court of Asps is active, you can offer the same Terms to any number of eligible creatures within its aura using a single bonus action and spending 1 CE. Each creature independently accepts or declines the offer.\n\nCourt of Asps satisfies the prerequisite for The Viceroy’s Court. An existing sheet that lists The Ptolemaic Court qualifies as well."
      },
      "Terms of Surrender": {
        "text": "As an action, spend 5 CE to offer Terms to a number of creatures up to your proficiency bonus that can hear and understand you. In addition to the benefits available through Opening Terms, you can offer to end one of the following conditions on an accepting creature. Choose charmed, frightened, or poisoned. Each creature independently accepts or declines the offer."
      },
      "Alexandria’s Price": {
        "text": "Hearing distance. 1 hour if accepted. When a creature’s attack or effect reduces you to 0 HP, you can offer it Final Terms. If it accepts, you stabilize at 1 HP and it is bound not to attack or harm you for 1 hour. Breaking this agreement triggers the Poison Rider with no save against the damage. If it declines, you fall unconscious normally and it takes 8d10 poison damage, halved on a successful Constitution saving throw. This refusal consequence is specific to Final Terms.\n\nAlexandria’s Price satisfies the prerequisite for The Gambit, Offered for Another. An existing sheet that lists The Last Gambit qualifies as well."
      }
    },
    "bruce-lee": {
      "The Final Draft": {
        "text": "When an attack would reduce you to 0 hit points, you can use your reaction and spend 10 CE to negate all damage from that attack. You can immediately make one unarmed strike against the attacker with advantage, provided it is within your reach. On a hit, the target takes 10d10 force damage and must succeed on a Constitution saving throw against your technique save DC or be stunned until the end of your next turn. After resolving this feature, you gain two levels of exhaustion. You can remove only one level of exhaustion gained from this feature per completed long rest. No other effect can remove these levels. Once you use this feature, you cannot use it again until you finish a long rest."
      },
      "The Intercepting Fist": {
        "text": "Your reach. When a creature within reach casts a spell or activates a technique feature with an observable component, such as speech, a gesture, a stance or a CE flare, make one unarmed strike against it. On a hit, the target makes a Constitution saving throw against your technique save DC. On a failure, the activation fails, the action is spent and half the CE spent is lost.\n\nThe Read the Intention feat requires The Intercepting Fist. With that feat, a hit reveals the spell or feature’s name and a brief summary of its effect even if the creature succeeds on its saving throw."
      },
      "The Returned Blow": {
        "text": "Unarmed reach. When Stop-Hit reduces the attack’s damage to 0, you can immediately make one unarmed strike against the attacker as part of the same reaction.\n\nThe One Inch, Returned feat requires The Returned Blow. Once you have the feat and know One-Inch Punch, you can use the punch in place of this strike. Pay the 1 CE for Stop-Hit and 4 CE for One-Inch Punch. The replacement does not cost the additional 3 CE for The Returned Blow.",
        "cost_line": "Part of Stop-Hit · 3 CE for the strike or 4 CE for One Inch, Returned, in addition to Stop-Hit"
      }
    },
    "alan-turing": {
      "Imitation": {
        "text": "As modeled. Half the original, minimum 1 round. Cross-Compilation improves damage and save DC at level 6. Activate one stored model. Reduce each damage die by one step along d12 → d10 → d8 → d6 → d4. Reduce the save DC by 2. If the original ability allows you to select multiple targets, reduce its maximum number of targets by one, to a minimum of one. An ability that originally targets one creature retains that target. Reduce each area dimension by 5 feet, to a minimum of 5 feet. The ability affects all eligible creatures within the reduced area. You cannot imitate an excluded ability or an uncomputable model."
      },
      "Rapid Execution": {
        "text": "Once per round, you can activate Imitation as a bonus action by spending 2 CE in addition to its normal activation cost. All other restrictions and penalties associated with Imitation apply.",
        "cost_line": "Bonus action · Normal Imitation cost + 2 CE"
      },
      "The Interrogator": {
        "text": "60 ft. 1 minute. One reaction per round. The creature makes an Intelligence saving throw against your technique save DC. On a success, it is immune to this feature for 24 hours. On a failure, once per round you can use your reaction to make it reroll an attack roll or saving throw it makes for a technique feature. It uses the lower result.\n\nThe Interrogator, formerly called The Test, qualifies you for The Interrogator Takes Notes. With that feat, when the affected creature activates a technique feature, you may use your reaction to record its model in place of the forced reroll that round. Normal storage limits apply. No Observation check or CE payment is required."
      }
    },
    "dreamworks-po": {
      "True Dragon Warrior": {
        "text": "Your Stillness no longer expires when combat ends. Once per long rest, you can enter the Dragon Warrior state as a bonus action for 1 minute. During this time, Skadoosh costs no Stillness and has a 30-foot cone. Panda Style’s bounce requires no reaction. The first time each round you would spend Stillness, spend 0 instead. When the state ends, you lose all remaining Stillness."
      },
      "Wuxi Finger Hold": {
        "text": "Make an unarmed strike. On a hit, the target makes a Constitution saving throw against your CE save DC with disadvantage. On a failed save, the target takes 8d10 force damage and is stunned until the end of your next turn. On a successful save, it takes half damage and is not stunned. A creature reduced to 0 hit points by this Maximum leaves no corpse."
      },
      "Chi Master": {
        "text": "Your Stillness maximum increases to three times your proficiency bonus. As a bonus action, choose one of the following options.\n\nSpend any amount of Stillness to grant one ally within 30 feet 5 temporary hit points per point spent.\n\nSpend 2 Stillness to end one of the following conditions on yourself. Choose blinded, deafened, poisoned, or restrained."
      },
      "The Scroll Is Blank": {
        "text": "You are immune to being frightened, and whenever you succeed on a saving throw against being charmed you gain 1 Stillness. Once per long rest, when you fail a Wisdom or Charisma saving throw, you may choose to succeed instead."
      },
      "Dumpling-Fueled Recovery": {
        "text": "Consume a ration, a dumpling, or equivalent food. Regain hit points equal to 1d8 + your Wisdom modifier + your level. You can end the poisoned condition on yourself or remove one level of exhaustion that was not caused by this feature."
      },
      "Panda Style": {
        "text": "Improvised weapons you wield deal 1d8 + your Strength modifier bludgeoning damage, and you may treat any unattended object within 5 feet as drawn without spending an action. When you take bludgeoning damage from a melee attack or a fall, you may use your reaction to halve it and bounce up to 10 feet in a straight line without provoking opportunity attacks."
      },
      "Skadoosh": {
        "text": "Each creature in a 15-foot cone must make a Dexterity saving throw against your CE save DC. On a failed save, it takes 2d8 + your Wisdom modifier force damage and is pushed 10 feet away from you. On a successful save, it takes half damage and is not pushed. At level 11, the cone extends to 20 feet and the damage increases to 3d8 + your Wisdom modifier."
      },
      "Inner Peace": {
        "text": "Your Stillness pool starts at 0 and can hold up to twice your proficiency bonus (PB). At the start of each of your turns, gain 1 Stillness if you have taken no damage since the start of your last turn. Unspent Stillness expires when combat ends.\n\nCenter. As a bonus action, gain 2 Stillness. You cannot attack until the start of your next turn.\n\nStill Heart. When an attack hits you, you can use your reaction and spend 1 Stillness to increase your AC by 2 against that attack."
      }
    },
    "dreamworks-kai": {
      "Jade Army": {
        "text": "Your jombie limit becomes 2 × PB, summoning costs 2 Stolen Chi per jombie, and your jombies gain your Master's Bane bonus damage against all creatures. Once per long rest, when you roll initiative with no jombies active, you may summon up to PB jombies as a free action. A jombie destroyed inside your Domain reforms at initiative count 20."
      },
      "The Jade Court — Every Master Kneels": {
        "text": "At initiative count 20, the sure-hit Kneel strips 3 CE from every hostile (no save) and converts it into Stolen Chi, filling your pool first (maximum 3 × PB) and then your worn amulets. A hostile with no CE left to give is instead restrained until the end of its next turn. Inside the Court, your Chi Rip costs 0 CE."
      },
      "The Oogway Theft": {
        "text": "Each target makes a Charisma saving throw against your CE save DC. On a failure, its current CE drains entirely into your pool and amulets (excess disperses), it is stunned for 1 minute (repeating the save at the end of each of its turns), and you gain temporary hit points equal to the CE stolen. Choose one target that failed its save. From it, you steal a signature feature of its technique and may use it once within the next hour (the GM decides which feature). On a success, a target loses CE equal to your level and is stunned until the end of your next turn. Constructs and creatures without chi are immune."
      },
      "Jade Tomb": {
        "text": "When you reduce a creature to 0 hit points, you can use your reaction to seal it in a new jade amulet. The amulet starts with Stolen Chi equal to half the creature’s remaining CE, rounded down, minimum 3 and maximum 10. It can start above 5 but cannot receive any more until it holds less than 5. You can refill it only up to 5. Your normal limit on worn amulets still applies. You may immediately summon one jombie from it without paying the summon cost. A creature sealed this way cannot be resurrected while its amulet exists. While you wear an amulet sealed from a creature with an innate technique, you may use one of that creature's technique features (the GM chooses a signature feature) once per long rest per amulet."
      },
      "Spirit Realm Chains": {
        "text": "Choose up to three creatures within 60 feet. Make a CE ability attack roll against each target. Each hit deals 2d6 slashing damage and lets you pull the target up to 15 feet toward you. If you have not used Chi Rip this turn, you may apply it to one hit without paying its normal CE cost. This spends the turn’s use of Chi Rip. Resolve all other hits normally without Chi Rip."
      },
      "Master's Bane": {
        "text": "When you damage a creature that has an innate technique or a CE pool, Chi Rip drains 3 CE instead of 2 (you gain 3 Stolen Chi), and your jombies' attacks against such creatures deal an extra 1d6 force damage. While you wear at least one jade amulet, creatures with a CE pool have disadvantage on saving throws against Chi Rip."
      },
      "Summon Jombie": {
        "text": "Use a jade amulet to summon a jombie. It is a Medium construct, AC 13 + PB, hit points equal to 5 × your level, speed 30 feet, immune to poison and psychic damage. It makes jade-blade attacks at +PB + your Charisma modifier to hit, dealing 1d10 + your Charisma modifier slashing damage. It acts immediately after you, obeys your commands, and lasts until destroyed or dismissed. You may maintain up to PB jombies at once. When a jombie is destroyed, 2 Stolen Chi returns to your pool."
      },
      "Jade Amulet": {
        "text": "Spend 3 Stolen Chi over 1 hour to create a jade amulet. You can wear up to PB amulets. Each normally holds up to 5 Stolen Chi. Only Jade Tomb can create an amulet with more than 5. Stored chi does not count against your pool maximum. As a free action on your turn you may move chi between your pool and your amulets. If an amulet is destroyed, its stored chi disperses."
      },
      "Chi Rip": {
        "text": "Once per turn when you hit a creature with an attack, you can spend 2 CE to deal an extra 1d8 necrotic damage. The target must succeed on a Constitution saving throw against your CE save DC or lose 2 CE. A creature without a CE pool still takes the damage.\n\nGain 1 Stolen Chi for each CE drained. Your pool starts at 0 and holds up to three times your proficiency bonus. You can spend Stolen Chi in place of CE on this technique’s features at a rate of 1 Stolen Chi per CE."
      }
    },
    "dreamworks-tai-lung": {
      "The Leopard Unbound": {
        "text": "Your speed increases by 10 feet and your Fury maximum becomes twice your proficiency bonus. You may start and finish a Nerve Strike sequence on different attacks in one turn. Limit one finisher attempt per creature per turn. On your first Fury expenditure each turn, retain one of the points you actually spend. Declare Fury on a hit before damage."
      },
      "Chor Gom Breaker": {
        "text": "As another creature would grapple, restrain or stun you, use your reaction before the condition applies to prevent it and gain 1 Fury. If caused by a technique or spell its originator takes psychic damage equal to your level. You cannot use this reaction while incapacitated."
      },
      "\"You Don't Know\"": {
        "text": "When you drop to 0 hit points, you may use your reaction to drop to 1 hit point instead, gain 2 Fury, and ignore the effects of exhaustion until combat ends. Nerve Strike costs you no CE until the end of your next turn."
      },
      "Maximum • Seven-Point Shutdown": {
        "text": "Make one unarmed strike. Before rolling the attack, you can consume the target’s mark to impose disadvantage on its initial Constitution saving throw. On a hit, deal the normal strike damage. The target then makes a Constitution saving throw. On a failure, it takes an additional 4d10 necrotic damage and is paralyzed for 1 minute. It repeats the save at the end of each of its turns without the mark penalty, ending the paralysis on a success. On an initial success, it takes half the additional damage and is not paralyzed. This strike cannot also apply Nerve Strike."
      },
      "Nerve Cascade": {
        "text": "Once per turn when a creature fails its saving throw against Nerve Strike, make one unarmed strike against a different enemy within 5 feet of the first and within reach. You may pay for Nerve Strike on that hit even if you already used it on the second creature this turn. It cannot trigger Cascade again."
      },
      "Fury timing": {
        "text": "You start each encounter with 0 Fury. The maximum applies to every source of Fury. You can spend Fury on an unarmed strike only after you hit and before you roll damage."
      },
      "Scroll-Denied Fury": {
        "text": "Your Fury maximum equals your proficiency bonus. Gain 1 Fury when you miss an attack and 1 Fury when a creature succeeds on a saving throw against one of your technique features. Each trigger can grant Fury only once per turn. When you hit with an unarmed strike, before rolling damage, you can spend any amount of Fury to deal an extra 1d8 force damage per point spent. You lose all Fury when combat ends."
      },
      "Leopard Blitz": {
        "text": "Your speed increases by 10 feet. If you move at least 20 feet in a straight line toward a creature, your first unarmed strike against it that turn has advantage. You may Dash as a bonus action by spending 1 CE."
      },
      "Nerve Strike": {
        "text": "Once per turn per creature, when you hit with an unarmed strike, you can spend 2 CE to target the heel, wrist, or jaw. For a curse, target the equivalent CE pathway. The target makes a Constitution saving throw. On a failure, the heel halves its speed, the wrist prevents reactions, or the jaw prevents speech and verbal components until the end of its next turn. On a success, none of these effects apply. Condition immunities still apply.\n\nRegardless of the result, the chosen point is visibly marked until the end of your next turn. A new mark replaces the previous mark on that creature.\n\nOn a later unarmed hit before the mark expires, you can spend 2 CE to target a different point and consume the mark. Instead of the normal effect, a failed save stuns the target until the end of its next turn. A successful save ends the sequence without effect. This finishing strike leaves no mark. If you stun the target, you cannot start another sequence on it until the start of its first turn after the stun ends."
      }
    },
    "dreamworks-rumpelstiltskin": {
      "King for a Day": {
        "text": "For 1 hour, crowds of neutral creatures treat you as royalty. They bow, offer hospitality, and obey reasonable requests, and you have advantage on Charisma checks against them. While it lasts, striking a Deal is a bonus action for you, and Debt Collection costs 2 CE."
      },
      "The Ultimate Contract": {
        "text": "Choose one decision, event, or outcome from the last 24 hours and declare what happened instead. Work with the GM to adjust the present accordingly. Creatures present for the original event make an Intelligence saving throw against your CE save DC. On a success, they remember both timelines. The target immediately owes you a Debt of your choosing, payable at once, no save. The rewritten day stands only if the GM and the affected players agree it is playable."
      },
      "The Escape Clause": {
        "text": "When you take damage or fail a saving throw, choose a creature that owes you a Debt. It makes the saving throw in your place, or takes the damage instead."
      },
      "All Magic Comes with a Price": {
        "text": "You sense the nature, parties, and price of each bargain made within 1 mile of you. You do not learn its Fine Print. When a creature within 30 feet of you regains hit points or gains temporary hit points from another source that you did not provide, you can use your reaction to make it pay 1 CE or take 1d4 psychic damage."
      },
      "Debt Collection": {
        "text": "Choose a creature within 60 feet that owes you a Debt that is due. It can pay immediately or make a Charisma saving throw against your CE save DC. On a failure, you choose whether it pays twice the price or undertakes one task you name as a disclosed binding vow. On a success, it pays the original price. The Deal then ends."
      },
      "Signed in Ink": {
        "text": "Spend 1 CE to manifest a quill that seals your Deals. The first time a debtor tries to evade a due Debt by fleeing, hiding, or refusing to answer, it automatically fails its next saving throw against your Debt Collection. Only you can counterspell or dispel a Deal you sealed with this quill. You must use an available effect that does so and pay its normal cost. Cancellation ends outstanding obligations and leaves already resolved benefits in place."
      },
      "Fine Print": {
        "text": "When you make a Deal, choose one clause and have the GM record it secretly. A creature can discover the clause before signing by reading the contract for 1 minute and making an Intelligence check that exceeds your CE save DC.\n\nDoubles at Dawn. The unpaid price doubles each dawn.\n\nTransferable. As a bonus action, you can transfer the Deal to another debtor. The new debtor can refuse with a successful Wisdom saving throw against your CE save DC.\n\nEarly Due. The price becomes due when you speak the debtor’s name.\n\nIn Kind. If the price remains unpaid, the debtor instead loses one skill or tool proficiency."
      },
      "The Deal": {
        "text": "Offer a Deal to one creature you can communicate with that is willing or charmed by you. Choose one immediate benefit and one deferred price.\n\nBenefits. Restore 2d8 + your Charisma modifier hit points, grant 12 temporary hit points, grant a 1d6 Edge die for one roll within 1 hour, or end the blinded, deafened, frightened, or poisoned condition.\n\nPrices. Choose 3d8 psychic damage at dawn, loss of one Hit Die, a prohibited act, or an owed favor.\n\nA creature can have only one of your Deals at a time. You can maintain a number of Deals equal to your proficiency bonus. A Deal is a binding vow. An ordinary Deal cannot be dispelled and ends only when paid or collected. Signed in Ink provides an exception for a Deal you seal with its quill."
      }
    },
    "dreamworks-jack-frost": {
      "Guardian of Childhood": {
        "text": "Children and the childlike always count as your believers, and they can always see you. Illusions, invisibility, and other visual effects cannot hide you from a believing child. Once per long rest, when an ally within 60 feet drops to 0 hit points, you may use your reaction to stabilize them and grant them temporary hit points equal to twice your current Belief."
      },
      "Eternal Snow Day": {
        "text": "A blizzard blankets a 1-mile radius for 8 hours, or until you dismiss it. Visibility drops to 60 feet; hostile creatures treat all terrain as difficult; tracks vanish within minutes. You and your believers ignore the storm entirely, and while it lasts you may use a bonus action to move from one snow-covered point to another within the storm."
      },
      "The Wind Remembers": {
        "text": "When you take damage from an attack you can see, move up to half your flying speed without provoking opportunity attacks, and the attacker has disadvantage on attack rolls against you until the start of your next turn."
      },
      "Whiteout": {
        "text": "Create a 60-foot-radius sphere of snow centered on yourself. The area is heavily obscured to every creature you choose to exclude; your believers see through it clearly. Hostile creatures treat the area as difficult terrain. You and your believers ignore both effects."
      },
      "Frostbite Patterns": {
        "text": "Cover the surface you touch with frost. For 1 hour, you may use an action to see and hear through the frosted surface as though you stood before it (range 1 mile). Alternatively, inscribe a message in the frost that only your believers can read."
      },
      "Snowball Barrage": {
        "text": "Make three ranged attacks (range 30/60 feet), each dealing 1d6 + your Charisma modifier cold damage on a hit. A creature hit must succeed on a Constitution saving throw against your CE save DC or be unable to take reactions until the start of your next turn. While your Belief is 6 or higher, hurl four snowballs instead."
      },
      "Wind-Rider": {
        "text": "Gain a flying speed equal to your walking speed + 10 feet until the end of your turn. While you have at least 3 Belief, the duration is 1 minute instead."
      },
      "Belief": {
        "text": "Your maximum Belief equals your proficiency bonus + your Charisma modifier. You always count as a believer, but your own belief grants no points. When another creature within 60 feet that can see you expresses belief in you, gain 1 Belief. Each creature can grant 1 point per round, or 1 point per 6 seconds outside initiative. An ally can express belief as a free action. At 3 and 6 Belief, apply the improvements listed in your other features. While you are your only believer, each of your technique features costs 1 additional CE."
      }
    },
    "dreamworks-pitch-black": {
      "The Boogeyman": {
        "text": "Creatures within 30 feet can be frightened by your technique even if they cannot see you. You have advantage on Intimidation checks against any creature that has ever heard the name Boogeyman (the GM decides which creatures qualify, usually most humanoids). Once per long rest, when a creature frightened by you drops to 0 hit points, you may use your reaction to regain 4d8 hit points and end one condition affecting you."
      },
      "The Long Dark: Every Dream Ends Here": {
        "text": "Explain the following rules to everyone in the Domain. At initiative count 20 each eligible enemy takes 2d8 psychic damage and is frightened of you until the next pulse. A creature protected against the sure-hit can make a Wisdom saving throw. On a success, it takes half damage and is not frightened. An action affirming belief in a person, memory or conviction ends this Domain’s fear on the speaker and protects them from its fear for the rest of this expansion. They still take the pulse damage. Fear immunity works normally. A save to end an existing fear never suffers the disadvantage from The Fear Grows Teeth."
      },
      "Maximum • Eternal Nightmare": {
        "text": "Each creature you choose within 60 feet makes a Wisdom saving throw. On a failure, it takes 6d8 psychic damage, gains a Tell of your choice subject to your limit, and becomes frightened of you for 1 minute. It repeats the save at the end of each of its turns, ending the fear on a success. On an initial success, it takes half damage and suffers no other effect.\n\nOnce per turn when a creature frightened by this Maximum takes damage, it takes an additional 1d8 psychic damage as part of the same event. This damage cannot trigger itself. Feed on Fear restores hit points based on one creature’s actual damage once per turn."
      },
      "Hoofprints": {
        "text": "Once per turn, when your Nightmare hits a creature, it can leave a pursuit Tell on that creature. This is the same 5-foot melee CE attack commanded as a bonus action under Nightmare Steeds. It uses 1d20 + your proficiency bonus + your Charisma modifier to hit, regardless of your CE ability. Hoofprints does not grant an additional attack. On your turn, you can direct the steed’s movement without spending an action. Only one steed can be active."
      },
      "Nightmare Steeds": {
        "text": "Summon one Large Nightmare for 1 hour. It can serve as a mount and acts on your initiative under your command. It has AC 13, HP equal to 5 × your level and a speed of 50 feet. You can have only one Nightmare at a time.\n\nAs a bonus action, command it to make one melee CE attack against a target within 5 feet of it. Roll 1d20 + your proficiency bonus + your Charisma modifier, even if you use a different CE ability. On a hit, the target takes 2d6 + your Charisma modifier psychic damage and must succeed on a Wisdom saving throw against your normal CE save DC or be frightened of you until the end of your next turn."
      },
      "Make it real": {
        "text": "Choose a Tell within 60 feet whose owner is within 15 feet of it. The owner need not be frightened. Consume the Tell and resolve the effect matching its image.\n\nFalling. The owner must succeed on a Dexterity saving throw or fall prone.\n\nIsolation. Until your next turn, a 10-foot-radius sphere of opaque black sand centered on the patch blocks everyone’s sight.\n\nPursuit. Move up to 20 feet toward the owner without provoking opportunity attacks."
      },
      "What the sand remembers": {
        "text": "A Tell is a stationary, visible 5-foot patch at the target’s feet that lasts 1 minute. Choose an image of falling, isolation, or pursuit. It reveals no private information. Each creature can have only one Tell. A new Tell on the same creature replaces its previous Tell. You can maintain a number of Tells equal to your proficiency bonus. If you exceed this maximum, remove the oldest Tell.\n\nA creature within 5 feet can erase the Tell by using an action to name the fear depicted or an object interaction to shine a held bright light on the patch. Erasing the Tell ends one frightened effect you imposed on its owner. Daylight alone does not erase a Tell."
      },
      "Nightmare Touch": {
        "text": "Make a melee CE attack against one creature within 5 feet. On a hit, it takes 2d8 psychic damage and must succeed on a Wisdom saving throw or become frightened of you for 1 minute. The target repeats the save at the end of each of its turns, ending the condition on a success. A hit leaves a Tell even if the target succeeds or is immune to fear."
      },
      "Fear Sand": {
        "text": "Shape black sand into a weapon or a wall for 1 minute. Weapon: a melee weapon (melee attack using your Charisma modifier) dealing 1d8 + your Charisma modifier psychic damage. Wall. Create a wall 10 feet long and 10 feet high within 30 feet. It lightly obscures the area and grants half cover to creatures behind it. You may maintain only one construct at a time."
      }
    },
    "dreamworks-puss": {
      "Live It Well": {
        "text": "Heroic recovers two lives per long rest instead of one. Finite nine recovers none. In Finite nine, after a long rest choose two different remembered losses. Each can fuel one of the three Lessons as a bonus action once before the next long rest. No entry can be chosen twice that day. When Nine Lives saves you, including a spared use, allies within 30 feet who see you gain temporary HP equal to PB + CE modifier, minimum 1, and advantage on their next save before the end of your next turn.\n\nRescue. Once per long rest when an ally within 30 feet would drop to 0 from damage, spend a reaction and one spare life to leave it at 1 instead. Same death exclusions as Nine Lives. Rescue does not grant a Lesson or trigger the benefits for nearby allies. At one life use Take Mine within 5 feet instead, subject to its own limit."
      },
      "Maximum • Nine Lives, One Cut": {
        "text": "Spend all chosen lives first. Make one rapier attack per life spent against creatures in reach. Each hit adds 3d8 of its damage type. If every attack hits the same creature, even with one attack, deal 4d8 extra once after the sequence. That creature makes a Constitution saving throw or is stunned through the end of your next turn. The final 4d8 is separate from any critical. Thresholds use your remaining lives. The Maximum cannot spend your last life.\n\nIf you have only one life left, you can use the following option once per long rest. Pay the same 5 CE and declare one attack under the normal Maximum rules. On a miss, a conscious target in reach can immediately spend its reaction to make one melee attack against you with advantage. You cannot riposte against that attack. This option grants no replacement life."
      },
      "Death Keeps His Word": {
        "text": "When using Nine Lives with a spare life, you can keep the life instead of spending it. You still use your reaction and choose a Lesson. You cannot use this on your final life or to discount an attack or rescue. At three or fewer lives, each weapon hit deals an additional 1d8 of its damage type."
      },
      "The Duelist’s Challenge": {
        "text": "Challenge one creature within 60 feet that sees and hears you for 1 minute. Gain advantage on melee attacks against it. It has disadvantage attacking others. When the challenged creature hits you with a melee attack, you can also use The Legend’s Blade against it after taking damage if you can still react. The duel ends when either participant drops to 0, you attack someone else or separation exceeds 60 feet. Intercepting its blow toward an ally does not end the challenge."
      },
      "Lives Behind Him": {
        "text": "Choose one Lesson immediately. Gain +2 AC until your next turn starts, gain advantage on the next saving throw before the end of your next turn, or restore 2d8 + CE modifier HP, minimum 1. You may choose the same Lesson on later escapes. Paying for an attack grants no Lesson.\n\nAt one life. Once per long rest when you roll initiative at one life, choose the AC or save Lesson. The AC option lasts until the start of your second turn."
      },
      "Softpaws": {
        "text": "Climb speed equals walking speed. You take no falling damage and land on your feet if able. Move through hostile spaces, paying normal difficult-terrain costs. You must end your movement outside other creatures’ spaces and still provoke opportunity attacks normally. Falling immunity only protects you."
      },
      "Fear Me, If You Dare": {
        "text": "One creature within 30 feet that sees and hears you makes a Wisdom saving throw. On a failure, it becomes frightened of you for 1 minute. It repeats the save at the end of each of its turns, ending the condition on a success."
      },
      "One left • Take mine": {
        "text": "When another willing creature within 5 feet would be hit by an attack, spend your reaction to take its place as target. Decide before damage. The hit and critical status stand. Apply your defenses against damage and riders. No movement. You must be a legal target and cannot already be hit by the same attack. You cannot spend or spare a life against this hit or redirect it again. Ordinary mitigation and healing remain possible. The ally never takes the hit."
      },
      "Three left • Count the exits": {
        "text": "Once on your turn after hitting with a rapier, move 10 feet without provoking opportunity attacks from the creature hit. You cannot use it at speed 0."
      },
      "The Legend’s Blade": {
        "text": "Gain rapier proficiency. When a creature misses you with a melee attack and you can reach it, make one rapier attack against it. On a hit add 1d8 of the attack’s damage type. This uses your reaction, so you cannot also use Nine Lives until you regain it."
      },
      "Nine Lives": {
        "text": "Start with nine lives, including your current life and eight spare lives. Once per round, when damage would reduce you to 0 HP, you can use your reaction and spend one spare life to remain at 1 HP instead. You cannot use this reaction against death from massive damage or an effect that kills you without reducing you to 0 HP. Subsequent damage can still reduce you to 0 HP. At one life, use the normal rules for death saves and revival. Revival does not restore spent lives.\n\nChoose one of the following options at character creation. Record each loss on your character sheet.\n\nHeroic. Regain one spent life per long rest, up to nine lives. Benefits for three lives and one life apply only while you are at or below the indicated threshold.\n\nFinite Nine. Spent lives never return, including those spent on your Maximum. Record each loss and its lesson. Reaching three lives and one life permanently unlocks the corresponding benefits."
      }
    },
    "dreamworks-toothless": {
      "King of Dragons": {
        "text": "Alpha’s Command reaches 120 feet in both modes. Command can now include beasts. Your commanded creatures have advantage on attacks while they can see you.\n\nRoyal Call. Once per long rest as an action at no CE cost, issue one order heard by every dragon within 1 mile. Resolve Command’s initial Wisdom saving throw, repeat saves, duration and safety limits. This replaces your existing Command. Once spoken the royal order cannot be changed. It does not affect beasts."
      },
      "Maximum · Lightning’s Heir": {
        "text": "Double flight speed after normal bonuses. Maintain your absorption. Plasma Blast gains 2d8 lightning and the explosive radius becomes 30 feet. This bonus replaces Lightning-Rider’s 1d8. Its speed and retaliation still work. Stormcall requires no CE and still takes your action. You cannot overlap two uses of this Maximum.\n\nLightning Dive. Once during the transformation as an action, fly at least 20 feet in a straight, unobstructed line to land on a legal surface within your remaining flying movement. Spend that movement and end the move on landing. This flight provokes normally. Each other creature within 10 feet of the traveled path makes a Dexterity saving throw, taking 8d10 lightning damage on a failure or half as much on a success. Each other creature within 20 feet of the landing makes a Strength saving throw or falls prone. A creature can suffer both effects, never two damage rolls from the same pass. If interrupted, resolve the traveled segment only and skip the landing burst unless you reached the declared landing."
      },
      "Stormcall": {
        "text": "While Lightning-Rider or Lightning’s Heir is active, or beneath an actual thunderstorm, choose a visible point. Each creature within a 20-foot-radius sphere makes a Dexterity saving throw. On a failure, it takes 5d10 lightning damage. On a success, it takes half damage. Plasma bonuses and Flyby do not apply. The thunder reveals your position."
      },
      "Alpha’s Command": {
        "text": "Choose Command or Rally for this action. Your voice must reach the recipients.\n\nCommand. Choose any number of dragons within range. A dragon is a creature whose stat block or current form explicitly identifies it as one. Each makes a Wisdom saving throw. On failure it follows your simple spoken instructions on its own turns for 1 minute, repeating the save at the end of each turn and ending on success. Issue or change one shared order on your turn without an action. No self-harm, forced vows, additional actions or expenditure of limited resources. A new Command ends the previous one.\n\nRally. Choose up to PB willing allies within range. Each may use its reaction to move up to half its speed by an available movement mode without provoking opportunity attacks. One of those allies can stand from prone for free before moving. This grants no flight."
      },
      "Lightning-Rider": {
        "text": "Activate this feature without spending CE. Your flight speed increases by 20 feet. A creature hitting you with a melee attack takes 2d8 lightning immediately after the hit. Plasma Blast adds 1d8 lightning to the concussive hit or to each creature in the explosive area, halved on the same successful save. You cannot stack multiple activations. The free use returns on a long rest. Starting at level 18, you can use this feature again by paying the cost listed in He Who Drinks the Sky."
      },
      "Plasma Blast": {
        "text": "Concussive. Spend 1 CE to make one ranged CE attack against a creature. A hit deals 2d10 force and pushes it 10 feet directly away, stopping at an obstruction.\n\nExplosive. Spend 3 CE and choose a visible point. Each creature in a 20-foot-radius sphere makes a Dexterity saving throw, taking 3d10 fire on failure or half on success.\n\nFlyby. Once on your turn if you flew at least 20 feet in a straight line immediately before this action, you may bank up to 90 degrees after firing. Spend up to 20 feet of your remaining flight immediately in the new direction. Creatures hit by Concussive or failing the Explosive save cannot make opportunity attacks against that movement. Firing reveals your position after the attack or saves resolve."
      }
    },
    "dreamworks-megamind": {
      "The Show Must Go On": {
        "text": "Presentation! costs you 0 CE, and if you begin your turn with no active duplicates, one re-forms in an unoccupied space within 30 feet of you. Once per long rest, when you are reduced to 0 hit points, you drop to 1 hit point, teleport up to 60 feet to an unoccupied space you can see, and 5 duplicates appear around you. Until the start of your next turn, attacks against you have disadvantage."
      },
      "The Grand Presentation": {
        "text": "Every creature of your choice within 120 feet that can see and hear you makes a Wisdom saving throw against your CE save DC. On a failure, it takes 8d8 psychic damage, and you implant a single suggestion in its mind (as the suggestion spell; it requires no concentration and lasts 8 hours). On a success, it takes half damage and receives no suggestion."
      },
      "The Unveiling": {
        "text": "Presentation! now conjures 5 duplicates, lasts 10 minutes, and you may place duplicates anywhere within 60 feet of you — they no longer need to mirror your position. As a bonus action, you may swap places with any one of your duplicates within 60 feet."
      },
      "Showman's Gambit": {
        "text": "Declare it aloud: name one creature you can see and one action — make an attack, cast a spell or use a technique feature, or move more than half its speed. For 1 minute, the first time the named creature takes the named action, it makes a Wisdom saving throw against your CE save DC. On a failure, the action fails and is wasted, and the creature takes 3d8 psychic damage. On a success, the action proceeds, but your next attack roll against that creature has advantage."
      },
      "The Speech": {
        "text": "Each creature of your choice within 60 feet that can hear you makes a Wisdom saving throw against your CE save DC. On a failure, it is charmed by you for 1 minute: it regards you as a beloved performer and will not willingly attack you or let you come to harm. The charm ends early if you or your allies damage the creature. On a success, the creature is unaffected. Creatures immune to being charmed are immune to this feature."
      },
      "Dehydration Gun": {
        "text": "Target one creature within 30 feet: it makes a Constitution saving throw against your CE save DC. On a failure, it shrinks one size category for 1 minute: its weapon attacks deal half damage, and it has disadvantage on Strength checks and Strength saving throws. On a success, the target is unaffected. A creature already shrunk by this feature cannot be shrunk further."
      },
      "Misdirection": {
        "text": "When a creature targets you with an attack, use your reaction before the attack roll to impose disadvantage on the roll or redirect the attack to an active holographic duplicate. If redirected, resolve the attack against the duplicate’s AC. A hit destroys the duplicate."
      },
      "Presentation!": {
        "text": "You conjure up to 3 holographic duplicates of yourself in unoccupied spaces within 30 feet of you. The duplicates mirror your movements and remain within 30 feet of you. Whenever a creature makes an attack roll against you, roll a d20: on a result of 11 or higher, the attack targets one of your duplicates instead (your choice which). A duplicate has AC 10 + your Charisma modifier and disappears when hit by an attack, before damage is rolled. Duplicates cannot attack, cast, or take actions. The effect lasts for 1 minute or until the last duplicate disappears."
      }
    },
    "dreamworks-mr-wolf": {
      "The Good Wolf": {
        "text": "Your Good maximum becomes 5. When you spend a Good point on your own d20 roll, you may grant one ally within 30 feet the same 1d8 on a d20 roll they make before the start of your next turn. Once per long rest, when an ally within 60 feet drops to 0 hit points, you may use your reaction to teleport up to 60 feet to an unoccupied space adjacent to them (no opportunity attacks), and they drop to 1 hit point instead."
      },
      "The Perfect Crime": {
        "text": "Choose one creature within 60 feet and make a Sleight of Hand check contested by its passive Perception. On a success, choose one theft: its reaction (it cannot take reactions for 1 minute); its bonus action (it cannot take bonus actions for 1 minute); or one use of a limited feature or prepared spell (the GM decides which uses qualify. The chosen use is unavailable, as if spent, until the creature finishes a short rest). On a failure, nothing is stolen — and the attempt leaves no trace. The target never knows. A creature can only be robbed by one Perfect Crime at a time."
      },
      "The Long Con": {
        "text": "Once per long rest, as an action, choose one object you can see — unattended, or carried by a creature — and declare that you stole it up to 10 minutes ago. Make a Sleight of Hand check with advantage, contested by the holder's passive Perception (unattended objects are simply yours). On a success, you have the object and nobody noticed the theft. On a failure, it stays put — but nobody knows you tried."
      },
      "Every Lock Has a Key": {
        "text": "Crack the Safe now works on any barrier, ward, glyph, or magical trap you can see within 30 feet without touching it. You learn the nature of anything you attempt to crack (its trigger, its rough strength, the school of magic that shaped it), whether you succeed or fail. Suppression now lasts 10 minutes."
      },
      "The Heist": {
        "text": "Spend 1 uninterrupted minute planning with your allies. Name a mark (a creature, object, or location) and an objective (steal, infiltrate, extract, deceive). For the next 10 minutes, every ally who planned with you has advantage on ability checks made directly toward the objective, and enemies have disadvantage on Perception checks to notice the crew's preparations. Only one heist may be active at a time."
      },
      "\"Good\"": {
        "text": "Whenever you take the Help action to aid an ally, spend your action protecting an ally (interposing, shoving them clear, taking the hit — the GM adjudicates), or deliberately spare a creature you could have killed or captured, you gain 1 Good point. Each trigger grants at most 1 point per turn, up to a maximum of 3 points. You may spend 1 Good point to add 1d8 to any d20 roll you make — declare after seeing the roll, before the outcome is determined. Unspent points fade when you finish a long rest."
      },
      "Misdirection": {
        "text": "When an ally within 30 feet of you takes the Help action to aid you, you gain advantage on the aided ability check or attack roll as normal and you add 1d6 to the roll. The bonus becomes 2d6 at 11th level.",
        "cost_line": "Passive"
      },
      "Crack the Safe": {
        "text": "Touch a magical barrier, ward, glyph, or alarm and make a Dexterity or Intelligence check with your thieves' tools (add your proficiency bonus if you are proficient) against a DC set by the GM — typically 10 + the effect's spell level, or the trap's save DC. On a success, choose one: suppress the effect for 1 minute, or open a 5-foot passage through it for 1 minute that only you and creatures you designate can use. On a failure, it triggers or holds. You know the check failed."
      },
      "Pickpocket": {
        "text": "As a bonus action, steal one held, worn, or small carried object from a creature within 5 feet: make a Sleight of Hand check contested by the creature's passive Perception. On a success, the object is on your person and the target notices nothing — unless you want it noticed. You cannot lift worn armor or anything larger than 1 feet in any dimension. Works in combat."
      }
    },
    "dreamworks-bob": {
      "The Blob": {
        "text": "You grow to Huge size for 1 minute. Each creature within 15 feet of you must make a Dexterity saving throw against your CE save DC: on a failure it is engulfed (as Engulf, except it takes 3d6 bludgeoning damage at the start of each of its turns, and you may engulf any number of creatures of Large size or smaller). On a success it is pushed 10 feet away from you instead. When the effect ends, engulfed creatures are expelled into unoccupied spaces within 5 feet of you."
      },
      "Snack Time": {
        "text": "As a bonus action, you consume one unattended, nonmagical object of Small size or smaller within 5 feet of you. You regain hit points equal to 1d8 + your Constitution modifier. You may do this a number of times equal to your proficiency bonus per long rest."
      },
      "No Vital Organs": {
        "text": "Critical hits against you become normal hits, and you have resistance to piercing damage."
      },
      "Engulf": {
        "text": "When you grapple a creature of your size or smaller, you may engulf it: it is pulled inside you. An engulfed creature is restrained and blinded, cannot breathe, and takes 2d6 bludgeoning damage at the start of each of its turns. It may escape by succeeding on a Strength (Athletics) or Dexterity (Acrobatics) check against your CE save DC as an action. You can engulf only one creature at a time, except while using The Blob."
      },
      "No Brain to Break": {
        "text": "You are immune to the frightened and charmed conditions, and you have resistance to psychic damage."
      },
      "Amorphous": {
        "text": "You can squeeze through any gap at least 1 inch wide without penalty, you can move through the space of a hostile creature (treating it as difficult terrain), and you have advantage on ability checks made to escape a grapple."
      }
    },
    "dreamworks-north": {
      "Guardian of Wonder": {
        "text": "Your Center of Wonder aura extends to 60 feet. The List no longer has a mark limit, and you may mark a creature as a free action once per turn. Once per long rest, when an ally within your aura would drop to 0 hit points, they drop to 1 hit point instead and gain temporary hit points equal to your Wisdom modifier + your proficiency bonus."
      },
      "Maximum • The Final Judgment": {
        "text": "Read the List to visible creatures within 60 feet up to your capacity. Use existing verdicts or valid new evidence under The List.\n\nNaughty. The target makes a Wisdom saving throw. On a failure, it takes 8d8 radiant damage and is stunned until the end of its next turn. On a success, it takes half damage and is not stunned. Erase that entry and spend its deed.\n\nNice. The target gains 4d8 + Wisdom modifier temporary HP and ends frightened and charmed.\n\nPending. The target can immediately use its reaction to Help an adjacent ally. If it does, resolve Nice for it too. No other automatic verdicts."
      },
      "The Reading of the List": {
        "text": "Read the List aloud. Enter any visible creatures within 60 feet up to capacity using deeds you witnessed since the last short rest. Spent deeds remain spent. You may replace older marks. For each Pending creature announce one concrete act that would earn Nice. Performing it resolves that entry for free even if another Pending entry already resolved this round."
      },
      "Judgment": {
        "text": "Once on your turn when you hit a Naughty target with a weapon, it must make a Wisdom saving throw. On a failure, the target is stunned until the end of its next turn. After the save, remove its mark regardless of the result. You cannot use that deed to mark the creature again."
      },
      "Center of Wonder": {
        "text": "Allies within 30 feet of you are immune to the frightened condition and gain +1d4 to saving throws against being charmed. The aura is inactive while you are unconscious."
      },
      "Portal Tattoos": {
        "text": "As a bonus action, spend 2 CE to teleport up to 60 feet to an unoccupied space you can see. You may do this a number of times equal to your proficiency bonus per long rest."
      },
      "The List": {
        "text": "As a bonus action enter a visible creature on the List for 1 minute. Cite one deed you witnessed in the last minute. Harming or deliberately endangering another makes it eligible for Naughty. Protecting, helping or healing another at a real cost qualifies for Nice. If both apply, use the later act. No qualifying deed means a Pending mark with no benefit. You can name a new deed as a bonus action to update the entry. No saving throw is required. You can maintain a number of marks equal to your proficiency bonus (PB) and dismiss them freely.\n\nNaughty adds 1d8 damage to each of your weapon hits on that target. Nice grants Wisdom modifier + PB temporary HP immediately and at each turn start. These do not stack.\n\nPending counts against capacity. Once per round when a Pending creature qualifies, record the verdict immediately at no action cost."
      }
    },
    "dreamworks-fairy-godmother": {
      "The Godmother's Ball": {
        "text": "Create a 60-foot aura centered on you. Allies that enter gain 20 temporary hit points (once each) and have advantage on Charisma checks and saving throws while inside. When an enemy in the aura damages an ally, it makes one Wisdom saving throw against your CE save DC. On a failure, apply the full You Are So Rude hex. The enemy takes 3d8 psychic damage and has disadvantage on attack rolls until the end of your next turn. On a success, it takes no damage and suffers no disadvantage. This trigger requires neither CE nor a reaction. Whenever an ally in the aura succeeds on a Charisma check, you gain 1 Favor, ignoring the per-condition gain limit above. The ball ends early if you are incapacitated."
      },
      "Happily Ever After, Enforced": {
        "text": "Choose one creature within 120 feet. It makes a Charisma saving throw against your CE save DC with disadvantage. On a failure, it takes 8d10 radiant damage and transforms into a harmless form for 1 minute. While transformed, it is incapacitated, its speed is 0, and it cannot act or speak. On a success, it takes half damage and does not transform.\n\nIf this Maximum reduces the creature to 0 hit points, it permanently transforms into a living, immobile garden ornament instead of dying."
      },
      "The Full Spread": {
        "text": "Your Favor maximum becomes 3 × PB. When you use Bibbidi-Bobbidi-Boo or hand out a potion, you may affect one additional creature."
      },
      "Called Due": {
        "text": "Choose a creature within 60 feet that you have granted a boon with this technique (a guise, a potion, or any Favor-spent aid). It makes a Wisdom saving throw against your CE save DC; on a failure it must obey one command you speak, as if by suggestion — no concentration required, lasting 1 minute or until completed. Commands that would cause it direct harm fail automatically. A creature that succeeds is immune for 24 hours."
      },
      "You Are So Rude": {
        "text": "When a creature within 60 feet damages you or an ally or openly insults you, you can use your reaction to hex it. It makes a Wisdom saving throw against your CE save DC. On a failure, it takes 3d8 psychic damage and has disadvantage on attack rolls until the end of your next turn. On a success, it takes half damage and is not hexed."
      },
      "Happily Ever After, Bottled": {
        "text": "You produce a vial of potion from your supplies; you can brew a number of vials equal to your PB + 1 per long rest, and unused vials lose potency after 24 hours. A creature that drinks a vial (an action) chooses its blessing.\n\nDashing. The creature gains 3d8 + your Charisma modifier temporary hit points and advantage on its next Charisma check within 1 hour.\n\nHandsome. The creature regains 2d8 + your Charisma modifier hit points and the poisoned condition ends on it."
      },
      "Bibbidi-Bobbidi-Boo": {
        "text": "Point your wand and transform one willing creature you can see within 30 feet, choosing one guise that lasts 1 minute.\n\nRoyal Guise. The target has advantage on Charisma checks and saving throws and gains +2 AC.\n\nSwift Steed. The target's speed increases by 20 feet and it ignores difficult terrain. A creature can wear only one guise at a time."
      },
      "The Favor Ledger": {
        "text": "You keep a ledger of Favors (maximum 2 × PB; it begins at 0). You gain 1 Favor when a creature you can see within 60 feet thanks you sincerely, does you a courtesy, or acts on your spoken suggestion — each condition at most once per turn. You may spend Favors on this technique's features; unspent Favors fade when combat ends.\n\nCall Due (lesser). As a reaction when a creature within 60 feet of you makes an attack roll, ability check, or saving throw, you may spend 1 Favor to impose disadvantage on the roll."
      }
    },
    "dreamworks-alex": {
      "The King Remembers": {
        "text": "You may enter Predator as a bonus action without spending CE. Riding the Edge no longer raises the control save DC. Once per long rest, when you fail a Predator control save, you may choose to succeed instead and gain 2 Spotlight."
      },
      "Maximum • The Wild Takes the Stage": {
        "text": "Each creature of your choice within 30 feet makes a Wisdom saving throw against your CE save DC: 8d10 thunder damage and frightened for 1 minute on a failure. On a success, it takes half damage and is not frightened. Then you may move up to your speed and make one claw attack (an unarmed strike dealing an extra 2d6 slashing damage) against each creature you move past, up to 3 attacks. When the Maximum ends, Predator ends and you gain 1 level of exhaustion."
      },
      "Stage directions": {
        "text": "Showstopper still costs 1 Spotlight when used as part of the Attack action. A creature moved by Dramatic Toss stops at the last legal space. A creature frightened by your Maximum repeats the save at the end of each of its turns. Movement during its claw attacks provokes opportunity attacks normally. Count completed Predator rounds when calculating the control DC."
      },
      "Encore": {
        "text": "Your Spotlight maximum becomes 3 × PB. You may use Showstopper as part of the Attack action instead of a bonus action."
      },
      "Someone Calls Your Name": {
        "text": "You make Predator control saves with advantage while an ally you can see is within 30 feet of you and able to speak. When you voluntarily end Predator, you gain 1 Spotlight."
      },
      "Feed the audience": {
        "text": "If an encore is pending, choose to cancel it for advantage on the control save or commit to repeating the requested accomplishment. A promise raises this save DC by 2 and pays 4 Spotlight instead of 2 if fulfilled. A failed save forces one weapon or unarmed attack as your action against the nearest creature you can reach after moving, breaking ties yourself. If none is reachable, Dash toward the nearest. No extra attacks. The forced action cannot earn Spotlight. You may end Predator after that action. Allies may always opt out of requesting an encore."
      },
      "Give In to the Hunger": {
        "text": "Enter the Predator state for 1 minute. While in Predator, your weapon and unarmed attacks deal an extra 1d6 slashing damage, you have advantage on attack rolls against creatures below half their hit points, and your speed increases by 10 feet. At the start of each of your turns in Predator, make a Wisdom saving throw (DC 10 + the number of rounds spent in Predator). On a failure you must use your action to attack the nearest creature, friend or foe. You may end Predator as a bonus action.\n\nRiding the Edge. While in Predator, when you hit with an attack you may spend 1 Spotlight to add 2d6 slashing damage – each time you do, the control save DC rises by 1 for the rest of this Predator."
      },
      "The Triumphant Roar": {
        "text": "Each creature in a 30-foot cone makes a Wisdom saving throw against your CE save DC: 3d8 thunder damage and frightened for 1 minute (it repeats the save at the end of each of its turns) on a failure. On a success, a target takes half damage and is not frightened. Allies in the cone are unaffected."
      },
      "Showstopper": {
        "text": "Choose one flourish.\n\nGrand Entrance. Move up to 20 feet without provoking opportunity attacks.\n\nDramatic Toss. Your next attack this turn deals an extra 1d8 damage and you may shove the target 10 feet.\n\nWorking the Crowd. Each creature of your choice within 15 feet makes a Wisdom saving throw against your CE save DC or is charmed by your performance until the end of your next turn."
      },
      "Center Stage": {
        "text": "Start combat with 0 Spotlight, up to a maximum of twice your proficiency bonus (PB). At the end of your turn one conscious observer who saw you within 60 feet can request an encore for free. A player controls their own request. Choose one of the following accomplishments from this turn. Leap means moving at least 20 feet before hitting. Lift means moving a creature at least 10 feet. Roar means making an enemy fail a technique save. Gain 2 Spotlight immediately when you repeat it on your next turn. Keep only one request. Declining has no penalty. Once per turn gain 1 Spotlight when an ally Helps your attack or when you use a bonus action and succeed on DC 15 Performance for a new observer. Each observer rewards the check once per combat. Spend 1 on a hit to add 1d6 of its damage type once per hit. Unspent points expire after combat."
      }
    },
    "dreamworks-bunnymund": {
      "Warrior of Spring": {
        "text": "You can burrow through worked stone as well as earth; your tremorsense while underground extends to 120 feet; your Erupt strikes deal an extra 3d6 bludgeoning damage and score a critical hit on a 19 or 20; and you can maintain twice as many armed eggs (2 × PB). Once per long rest, you may unleash The Great Eruption without spending CE."
      },
      "The Great Eruption": {
        "text": "Choose up to six points on the ground within 120 feet of you. You erupt at each in sequence: each creature within 10 feet of an eruption point makes a Dexterity saving throw against your CE save DC — 4d8 bludgeoning damage and knocked prone on a failure, half damage without falling prone on a success. You may plant one egg construct (no action, no CE) at any two of the eruption points, armed as you choose. You end this technique in the space of the final eruption."
      },
      "The Burrow Remembers": {
        "text": "Your burrow speed equals your walking speed. Once per long rest, when you would drop to 0 hit points, you instead burrow up to your burrow speed without provoking opportunity attacks and regain hit points equal to your level + your Dexterity modifier. The triggering damage cannot reduce you below 1 hit point before the dive."
      },
      "Spring Militia": {
        "text": "Sentry eggs fire twice per round (two projectiles, same or different targets). Egg bombs deal 5d8 thunder damage and leave the area difficult terrain until cleared. Decoy eggs can move up to 20 feet on your turn at your mental command. You may now plant eggs as a bonus action instead of an action."
      },
      "The Warren Network": {
        "text": "Your burrow speed becomes 30 feet and you gain tremorsense 60 feet while underground. As a bonus action you may open a warren mouth: one willing creature within 5 feet of you can ride your tunnels — when you burrow, it moves with you and surfaces when you do. Your Erupt strikes now deal an extra 2d6 bludgeoning damage, and a creature hit must succeed on a Strength saving throw against your CE save DC or be knocked prone."
      },
      "Egg Constructs": {
        "text": "You can keep a number of war-eggs armed equal to your proficiency bonus (PB). Arming another cracks the oldest. As an action, plant an egg in an unoccupied space within 30 feet and choose its arming.\n\nSentry egg. It lasts 1 minute; at the start of each of your turns it fires a projectile at a hostile creature within 60 feet (+PB + your Dexterity modifier to hit, 1d8 + your Dexterity modifier force damage).\n\nEgg bomb. It detonates at the start of your next turn, or when a creature enters within 5 feet of it — each creature within 15 feet makes a Dexterity saving throw against your CE save DC, 3d8 thunder damage on a failure, half on a success.\n\nDecoy egg. The first attack roll made against you while the decoy stands within 15 feet of you targets the decoy instead, and it cracks. Eggs have AC 12 and 5 hit points."
      },
      "Twin Boomerangs": {
        "text": "As an Attack action, throw both boomerangs. Make two ranged weapon attacks (1d8 + your Dexterity modifier slashing damage each, range 80/160 feet; you are proficient). The boomerangs return to your hands at the end of the throw whether they hit or miss. If both boomerangs strike the same target, the second deals an additional 1d8 slashing damage. At 11th level the damage becomes 2d8 + your Dexterity modifier each."
      },
      "The Warren Below": {
        "text": "You gain a burrow speed of 20 feet through unworked earth, sand, and loose soil. You can remain buried for up to 10 minutes at a time, and while fully underground you are unseen and cannot be targeted by effects that require sight. Erupt: when you emerge from underground into a space adjacent to a hostile creature, the first melee attack you make against it before the end of your turn has advantage and deals an extra 1d6 bludgeoning damage."
      }
    },
    "dreamworks-eris": {
      "Discord Incarnate": {
        "text": "You cannot be charmed, frightened, or possessed. Creatures you make spite-bound or affect with Sow Discord no longer repeat their saving throws at the end of their turns. The effect still expires after 1 minute. Before then, it ends only if you become incapacitated, choose to end it or the apple responsible for that binding is destroyed. Your Spite no longer fades when combat ends. Once per long rest, when you drop to 0 hit points, you reform in an unoccupied space within 60 feet, with hit points equal to your Charisma modifier + your PB."
      },
      "The Apple, Perfected": {
        "text": "You hurl the true Apple of Discord to a point within 120 feet: each hostile creature in a 30-foot-radius sphere must make a Wisdom saving throw against your CE save DC at disadvantage. On a failure, it is spite-bound for 1 minute. On a failed save, the target’s concentration ends, and one beneficial spell affecting it (your choice) ends. A creature that fails by 5 or more immediately uses its reaction to make one weapon attack against the nearest creature other than you."
      },
      "Eris Unbound": {
        "text": "Your spite-bound and Sow Discord effects ignore immunity to the charmed condition — a creature immune to charm instead makes its saves with advantage. When a creature spite-bound by you drops to 0 hit points, one hostile creature within 30 feet of it must make a Wisdom saving throw against your CE save DC or become spite-bound for 1 minute."
      },
      "Goddess of Chaos": {
        "text": "You are immune to being charmed. Your Spite maximum becomes 3 × PB, and when you roll initiative with no Spite, you gain Spite equal to your PB. Creatures have disadvantage on saving throws against your spite-bound and Sow Discord effects while they are concentrating or under the effect of a beneficial spell."
      },
      "Petty Spite": {
        "text": "As a reaction when a hostile creature you can see succeeds on an attack roll, saving throw, or ability check, you may spend 2 Spite to force it to reroll and take the lower result. Additionally, once per turn when you deal damage to a creature that is concentrating, benefiting from a beneficial spell, or spite-bound, you deal an extra 2d8 psychic damage."
      },
      "Sow Discord": {
        "text": "Pick two hostile creatures within 60 feet of each other that can see or hear you. Each makes a Wisdom saving throw against your CE save DC. On a failure, each regards the other as a hated rival for 1 minute: it has disadvantage on attack rolls against any creature except its rival, and whenever it can include its rival in an attack or effect, it must. It may repeat the save at the end of each of its turns. If both fail their initial saves, you gain 2 Spite."
      },
      "A Thousand Borrowed Faces": {
        "text": "You physically reshape into any humanoid you have seen — face, voice, build — for 1 hour or until you dismiss it (no action). This is no illusion: only truesight or a successful Insight check against your CE save DC pierces it. While wearing a specific person's face, their allies treat you as that person until you act with open hostility. You retain your own game statistics."
      },
      "The Apple of Discord": {
        "text": "You carry a pool of Spite (maximum 2 × PB; it begins at 0). You gain 1 Spite whenever a hostile creature you can see takes the Help action, benefits from flanking or Pack Tactics, or succeeds on a saving throw to maintain concentration — each condition at most once per turn. Unspent Spite fades when combat ends.\n\nAs an action, you produce a golden apple and place or hurl it at a point within 60 feet. Each hostile creature within 20 feet of the apple that can see it must make a Wisdom saving throw against your CE save DC. On a failure, the creature is spite-bound for 1 minute: it must attack the nearest creature other than you on each of its turns, and it may repeat the save at the end of each of its turns, ending the effect on a success. While two or more creatures are spite-bound by the same apple, you gain 1 Spite at the start of each of your turns. The apple is a real object (AC 10, 1 hit point) — destroying it ends the effect for creatures bound by it.\n\nSpiteful Turn. As a bonus action, you may spend 1 Spite to deal 1d6 psychic damage to one spite-bound creature you can see within 60 feet."
      }
    },
    "dreamworks-penguins": {
      "The Squad Never Breaks": {
        "text": "Your Plans no longer fade when combat ends. Once per long rest, as a bonus action, gain the following benefits for 1 minute. Skipper's Orders costs no Plans; Kowalski's Analysis targets every hostile creature you can see within 60 feet at once; and Private's Heart costs no Plans and is no longer limited to once per combat. When the minute ends, your Plans empty."
      },
      "Operation: Smile and Wave": {
        "text": "Every ally within 60 feet of you may move up to half its speed without provoking opportunity attacks. Every hostile creature within 60 feet of you that you can see must make an Intelligence saving throw against your CE save DC: on a failure it is Analyzed as though by Kowalski's Analysis. Every hostile creature within 20 feet of you takes 6d6 bludgeoning damage (Dexterity saving throw against your CE save DC halves). Every ally within 30 feet of you gains temporary hit points equal to 2d6 + your Intelligence modifier."
      },
      "Black-Ops Coordination": {
        "text": "Your Plans maximum becomes 3 × PB. Skipper's Orders costs no Plan when it targets a single ally. Rico's Arsenal may now produce items worth up to $25,000, and produced items last 8 hours instead of 1."
      },
      "Private's Heart": {
        "text": "When an ally within 30 feet of you drops to 0 hit points or fails a death saving throw, use your reaction before the outcome resolves. The ally drops to 1 hit point instead, or the failed save becomes a success, and the ally gains temporary hit points equal to your Intelligence modifier + your PB. You may use this feature once per combat."
      },
      "Rico's Arsenal": {
        "text": "Produce one nonmagical, mundane item worth no more than $5,000 — it appears in your space and vanishes after 1 hour. Alternatively, make a ranged attack with an improvised explosive (range 20/60 feet) against one creature; on a hit, it takes 3d6 bludgeoning damage."
      },
      "Kowalski's Analysis": {
        "text": "Choose a creature you can see within 60 feet: it makes an Intelligence saving throw against your CE save DC. On a failure it is Analyzed for 1 minute: attacks made against it by you and your allies deal an extra 1d6 damage, and you learn one of its damage resistances, immunities, or vulnerabilities, if it has any. On a success, nothing happens."
      },
      "Skipper's Orders": {
        "text": "Choose up to PB allies within 60 feet of you: each may use its reaction to move up to half its speed without provoking opportunity attacks. Alternatively, choose one ally within 60 feet: it gains one additional action on its next turn, which it may use only to Dash, Disengage, or Use an Object."
      },
      "One Squad, One Body": {
        "text": "Your squad of four uses a single stat block. You occupy one space, move once, act once, and track one pool of hit points and CE. The squad cannot split up. You carry a pool of Plans (maximum 2 × PB; it begins at 0). At the start of each of your turns, if at least one ally is conscious within 30 feet of you, gain 1 Plan. You may spend Plans on this technique's features; unspent Plans fade when combat ends.\n\nOperative’s Assist. As a bonus action, you may spend 1 Plan to take the Help action."
      }
    },
    "dreamworks-tooth-fairy": {
      "Guardian of Memory": {
        "text": "Your Memories no longer fade when you finish a long rest, and the swarm's Perception advantage extends to 120 feet. Once per long rest, when an ally within 60 feet of you would drop to 0 hit points, you may use your reaction to intervene. They drop to 1 hit point instead, and they are immune to being frightened and charmed for 1 minute."
      },
      "The Full Collection": {
        "text": "Every hostile creature within 60 feet of you makes a Wisdom saving throw against your CE save DC. On a failure, you collect 1 Memory from that creature (respecting your maximum) and it takes 6d8 psychic damage. On a success, it takes half damage and you gain no Memory from it."
      },
      "Every Tooth Tells": {
        "text": "A creature below half its hit point maximum makes its saving throw against Taken, Not Given at disadvantage. A Cherished Memory, Returned now restores 4d8 + your Wisdom modifier hit points and also ends the poisoned condition."
      },
      "The Vault Remembers": {
        "text": "Your Memory maximum becomes 3 × PB. Additionally, when a hostile creature fails a saving throw against one of this technique's features, gain 1 Memory from that creature."
      },
      "The Swarm Skirmishes": {
        "text": "Choose a creature within 60 feet of you: it takes 3d6 piercing damage, and it cannot take reactions until the end of your next turn. You may use this feature once per turn."
      },
      "A Cherished Memory, Returned": {
        "text": "Spend 1 Memory from any creature. One ally within 60 feet regains 2d8 + your Wisdom modifier hit points and ends either the frightened or charmed condition on itself."
      },
      "Taken, Not Given": {
        "text": "Spend 1 Memory tied to the target. The creature makes a Wisdom saving throw against your CE save DC. On a failure, for 1 minute it has disadvantage on attack rolls and subtracts 1d4 from its saving throws. The memory is spent whether the save succeeds or fails."
      },
      "The Memory Keepers": {
        "text": "Your swarm grants advantage on sight-based Perception checks within 60 feet of you. When a hostile creature within 60 feet drops to 0 hit points, becomes stunned, or becomes incapacitated, gain 1 Memory tied to that creature. Each trigger grants at most 1 Memory per turn. You can store up to twice your proficiency bonus (PB) in Memories and spend them on this technique’s features. Unspent Memories expire when you finish a long rest.\n\nKept Close. As a bonus action, spend 1 Memory tied to a creature you can see. You have advantage on your next attack roll against that creature before the end of your turn."
      }
    },
    "dreamworks-sandman": {
      "The Eternal Guardian": {
        "text": "While you are conscious, allies within 30 feet of you cannot be frightened or charmed. Once per long rest, when an ally within 60 feet of you drops to 0 hit points, you may use your reaction. They drop to 1 hit point instead and fall unconscious for 1 minute (an ally can wake them with an action). While they slumber, they regain 1d8 + your Wisdom modifier hit points at the start of each of their turns."
      },
      "The Golden Dawn": {
        "text": "Each hostile creature within 60 feet makes a Wisdom saving throw against your CE save DC: on a failure it falls unconscious for 1 minute (damage wakes it; an ally can wake it with an action). Each ally within 60 feet ends the frightened, charmed, and blinded conditions on itself and gains temporary hit points equal to 3d8 + your Wisdom modifier."
      },
      "Sand-Speech": {
        "text": "You can shape words and images in golden sand to communicate with any creature that can see you within 60 feet. No shared language is required. As an action (2 CE), release a sand-wisp that travels up to 1 mile and returns within 10 minutes, replaying what it witnessed as silent moving sand-images."
      },
      "Dreamcraft": {
        "text": "Conjure a Large companion of golden sand that lasts 1 hour — choose its form: a Dreamsteed (rideable, speed 60 feet; its rider cannot be frightened or charmed while mounted), a Sandskiff (a floating platform carrying up to four creatures, fly 40 feet), or a Sentinel (stands guard; as a reaction when an adjacent ally is attacked, it interposes and the attack targets the Sentinel instead). It acts on your initiative under your command and can take the Dash, Disengage, or Help action. In any form it has AC 13 and hit points equal to 5 × your level. It cannot attack."
      },
      "Guardian's Watch": {
        "text": "When you take a long rest, sleeping allies within 60 feet cannot be surprised while they sleep, and you wake instantly the moment a hostile creature enters that radius. You still gain the rest's full benefit."
      },
      "Good Dreams": {
        "text": "Each target gains temporary hit points equal to 1d8 + your Wisdom modifier (2d8 + your Wisdom modifier at 11th level), and you end either the frightened or the charmed condition on each of them."
      },
      "Lullaby Sand": {
        "text": "The target makes a Wisdom saving throw against your CE save DC: on a failure it falls unconscious for 1 minute. Any damage wakes it; a creature can use its action to wake it gently, no check needed. While it slumbers this way it cannot be frightened or charmed. A creature that does not sleep is unaffected."
      },
      "Dreamsand": {
        "text": "Shape golden dreamsand into a protective form for 1 minute (one at a time): a shield (you or an adjacent ally gain half cover), a rope (50 feet, supports 500 lb), a net, or a lantern (sheds bright light in a 20-foot radius and dim light for 20 feet beyond). You cannot use Dreamsand to create a weapon.\n\nDreamsand net. Target one Medium or smaller creature you see within 30 feet. A Dexterity saving throw avoids the net. On failure it is restrained. The target or an adjacent helper can spend an action on a Strength check against your technique DC to end it. The net ends after one minute or when you replace that Dreamsand form."
      }
    },
    "sun-tzu": {
      "Master of the Field": {
        "text": "For 1 minute you can write Plans at any time before the triggering event, without using an action. Each Plan costs 1 CE to write. See a trigger through the observations of a creature you perceive. Choose ordering among simultaneously eligible Plans. Every response during this state incurs its matching debt and costs 1 CE to fire, waived only for a perfect prediction. Accepting Tempo Debt is mandatory. Until it clears, the Responder cannot respond again, even in the same chain. Repayment requires no separate action."
      },
      "Victory Already Decided · The War Room Beneath Heaven": {
        "text": "Explain the following rules to everyone in the Domain. Creatures may stay silent but cannot deliberately misstate an intended action. At initiative count 20 of each round while the Domain is active choose up to PB hostiles. Each must declare its next intended action aloud. A creature protected against the sure-hit does not have to declare an action. Until next count, if one voluntarily abandons its declaration to act differently, write an immediate Plan against it for 1 CE with an eligible Responder inside. Pay half the adjusted activation cost rounded up, minimum 1. You may write only one Plan per breach. It cannot qualify for the perfect prediction waiver. A creature does not breach its declaration if the action becomes impossible or if it remains silent outside the initiative count. No extra attacks on expansion. The brief enclosed version collects eligible declarations including allies only until turn end. Ordinary Plans survive collapse until their own expiry but cannot activate in Burnout."
      },
      "Supreme Excellence": {
        "text": "You need only know the location of a Responder in legal range. After a perfect prediction, you can write one fresh independent Plan for 1 CE without an action. This may accompany a paid Linked Plan. Both concern future events."
      },
      "No Plan Survives Contact": {
        "text": "When an event invalidates a Plan’s trigger or makes its response impossible, you can rewrite both before discarding the Plan. Keep its Responder, expiration, and other terms. Choose a future trigger and check eligibility again. You cannot rewrite a Plan after a valid response has resolved, even if its attack missed."
      },
      "Maximum · Subdue the Enemy Without Fighting": {
        "text": "Each hostile creature within 120 feet makes a Wisdom saving throw. On a failure, it cannot willingly take hostile actions against you or your allies for 1 minute. It repeats the save at the end of each of its turns, ending the effect on itself on a success. Damage also ends the effect on that creature. A creature that succeeds on its initial save is unaffected.\n\nIf you or an ally takes a hostile action against any creature, the effect ends for everyone. This includes a hostile response you enforce with a Plan."
      },
      "Distributed Command": {
        "text": "Choose up to PB eligible officers until your next long rest. You can name a Responder you know but cannot see if the Responder is within 1 mile of an officer. Record the officer who establishes range. Officers can respond. This does not extend the reach of a response or let you perceive a hidden trigger."
      },
      "Revealed Strategy": {
        "text": "When writing a Plan, you may announce its trigger and response aloud. If an enemy hears the announcement and knowingly triggers that Plan, reduce the activation cost by 1 CE, to a minimum of 1 CE. Apply this reduction before the perfect prediction waiver. You may also announce false Plans at no cost. Inspection cannot distinguish a genuine Plan from a bluff.\n\nOnce per round, without using an action, spend 1 CE when a creature you have already seen act in this combat declares an action. You learn whether the declaration matches its current intent. The creature can still change its mind."
      },
      "Linked Plans": {
        "text": "Write a follow-up without an action after resolving the response. Its trigger must be the first future observable consequence of that result. For the response’s own roll or target decision, write the follow-up just before that part resolves. Never name a known result retroactively. When one event triggers multiple Plans, list the matching Plans from oldest to newest before resolving any of them. Resolve one response fully, then continue through the list, rechecking costs, targets and debt. Put fresh events in order behind that list. Treat each distinct declaration, movement, or result as a separate event. Each Plan can resolve only once. There is no limit to the number of linked Plans. Always pay at least 1 CE for a new Plan, including during shortcuts."
      },
      "Tempo Debt": {
        "text": "Before the response resolves, the Responder alone can voluntarily accept Tempo Debt to reduce the Plan’s activation cost to 1 CE. At the start of its next normal turn, it loses the action or all movement corresponding to its response, then clears the debt. Until then, it cannot respond to another Plan. Perfect predictions, rest, a change of controller, death and revival do not clear debt. Pay the activation cost even if a legal response fails.\n\nTo qualify for a perfect prediction, when writing a Plan, identify an uncertain enemy decision with at least two plausible choices. Ask the GM to confirm eligibility. Set aside the normal activation cost. If the enemy makes the exact choice you predicted and the response resolves as written, release the reserved CE. This waives the entire activation cost, including any minimum. You still pay to write the Plan, and the Responder still pays its own costs.\n\nAgreed misses, your own commands, guaranteed outcomes of other Plans and routine initiative events cannot qualify. If the trigger occurs but debt, insufficient CE or an illegal response prevents activation, expend the Plan without resolving it. An unmatched Plan stays active while its trigger remains possible, subject to its normal expiration."
      },
      "Laying Plans": {
        "text": "Choose yourself or a creature you can see within 120 feet as the Responder. A creature with Tempo Debt is ineligible. Write a Plan specifying an observable future event and exactly what the Responder will do. Include all targets, movement and required choices. Show the Plan to the GM before the writing disappears. Each paid Plan remains active until triggered or until your next long rest. There is no limit on active Plans.\n\nThe event must match exactly. A trigger based on declaring an attack resolves before the attack. A trigger based on a hit resolves after the hit. A Plan cannot reverse a resolved event, grant information or automatically cancel an action. When the trigger occurs, expend the Plan before continuing. The Responder immediately takes the specified action or moves up to its speed, even if unwilling. This requires no saving throw or reaction and grants no extra turn or bonus action. An incapacitated creature cannot take an action this way. Movement follows normal terrain and opportunity attack rules.\n\nThe Responder pays all required costs and chooses whether to use optional benefits. It must have the resources, uses and access to the target that the response requires. An Attack action includes all attacks normally available at that time. Features limited to the Responder’s turn still require its turn. Attacks can miss, targets can save and other creatures can interrupt normally."
      }
    },
    "miyamoto-musashi": {
      "Two Heavens as One, Perfected": {
        "text": "While in Niten Stance: your weapon attacks score critical hits on a roll of 19–20; your Answering Cut deals an additional 2d8 force damage; and when you take the Attack action, you may make one additional weapon attack as part of that action."
      },
      "Mushin (No Mind)": {
        "text": "Your Answering Cut no longer requires your reaction — it still triggers only once per turn."
      },
      "Refined Simple Domain: The Duel Already Concluded": {
        "text": "Create a 15-foot-radius Simple Domain centered on yourself. Disclose these three rules to all creatures inside.\n\nNo Second Blade. An attack, effect, or technique originating outside the Domain cannot target or affect a creature inside it.\n\nThe Conclusion. When a melee attack misses you inside the Domain, your Answering Cut against the attacker deals an additional 2d8 force damage.\n\nOne Duelist. When you activate the Domain, name one creature inside it as your Duelist. It cannot willingly leave the Domain’s radius while the Domain lasts. You may dismiss the Domain as a free action."
      },
      "Ganryū Island: Where the Oar Fell": {
        "text": "When the Domain opens. Name one Duelist inside and disclose the three rules of The Duel Already Concluded across the island. No Second Blade blocks outside interference. The Conclusion adds its normal force dice to an Answering Cut. One Duelist forbids the named opponent’s willing exit while exposed. This gives no second barrier or extra Focus slot. Protection and contested space suspend the exit restriction locally.\n\nAutomatic strike. At initiative count 20 after clashes the island delivers one spectral Answering Cut to the named Duelist inside. It deals your wielded melee weapon’s normal damage plus The Conclusion’s 2d8 force and one set of Domain dice without a miss trigger, reaction, attack or initial save. Niten’s normal passive bonuses apply once. A protected Duelist makes a Dexterity saving throw against your Domain DC for half damage. No critical or Black Flash.\n\nAnswers. When a melee attack misses you, you can use Answering Cut normally, including The Thrown Answer if known. You can answer up to twice per round on different turns. The first costs the normal reaction. The second needs no reaction. These attacks still roll. The sure-hit uses neither Answering Cut. If the Duelist leaves or falls, name a replacement at the next count or forgo the strike.\n\nExample. With no attacks against you, the island still cuts the Duelist at 20. If a second foe then misses you in melee, spend your reaction for a separate rolled Answering Cut."
      }
    },
    "saladin": {
      "The Code Outlives the Man": {
        "text": "When you drop to 0 hit points, you drop to 1 hit point instead, your active Siege Laws last for the rest of the encounter (no concentration required), and every ally within 60 feet gains temporary hit points equal to 5 × your PB."
      },
      "Hattin: The Horns Encircled": {
        "text": "Every enemy within 30 feet must make a Wisdom saving throw against your technique DC. On a failure, for 1 minute the creature has disadvantage on attack rolls against creatures other than you and cannot willingly move farther away from you (it may repeat the save at the end of each of its turns)."
      },
      "Richard's Horses": {
        "text": "Restore 2d8 + your Constitution modifier hit points to a creature you touch, including an enemy."
      },
      "The Siege Laws": {
        "text": "Choose one Law and explain it to all creatures in the radius.\n\nLaw of Quarter. When an enemy within the radius reduces a creature to 0 hit points, the enemy takes 3d8 force damage.\n\nLaw of Sanctuary. Allies within the radius gain half cover (+2 AC and +2 to Dexterity saving throws).\n\nLaw of Challenge. Name one enemy you can see. It has disadvantage on attack rolls against creatures other than you. You may change the Law by spending another action (no additional CE)."
      },
      "The Code Spoken": {
        "text": "Choose up to PB willing creatures within 30 feet. They are Shielded until the start of your next turn. When an enemy within 30 feet of you attacks a Shielded creature, you may use your reaction to interpose: the attack targets you instead, and you gain resistance to that attack's damage."
      }
    },
    "leonardo-da-vinci": {
      "The Smile": {
        "text": "Your next Grand Composition requires no concentration, unwilling creatures get no save, and its repositioning cannot be undone by forced movement for 1 minute."
      },
      "Vitruvian Man: The Perfected Field": {
        "text": "At the start of each of your turns, you may slide every creature in the area up to 10 feet (willing creatures may decline; unwilling creatures that failed a Strength saving throw when the field was created are slid — those that succeeded are immune to the field's slides for the duration). While the field stands, your Golden Section costs no CE."
      },
      "The Grand Composition": {
        "text": "Every creature you can see within 90 feet is slid up to 30 feet to positions you choose (willing creatures may decline; unwilling creatures make a Strength saving throw to resist), and you reshape all difficult terrain in the area as you like for 1 minute."
      },
      "The Living Diagram": {
        "text": "Your Golden Section slide becomes 15 feet. Additionally, when you slide a creature, it provokes opportunity attacks from your allies as it moves."
      },
      "Vanishing Point": {
        "text": "Choose a point within 60 feet. Ranged attacks against your allies within 15 feet of that point have disadvantage."
      },
      "The Ideal Form": {
        "text": "Reposition up to PB creatures you can see within 60 feet, sliding each up to 20 feet (willing creatures may decline; unwilling creatures make a Strength saving throw to resist). Until the start of your next turn, your allies among them gain +2 AC."
      },
      "Anatomical Eye": {
        "text": "You always know exact distances without measuring, and difficult terrain costs you no extra movement. Additionally, as a bonus action you may study one creature you can see and learn its current movement speeds."
      },
      "The Golden Section": {
        "text": "Choose one creature you can see within 60 feet. If it agrees, slide it up to 10 feet in a direction you choose. It can refuse without a roll. You still spend the bonus action and 1 CE unless another feature waives the cost."
      }
    },
    "zhuge-liang": {
      "The Dead Frighten the Living": {
        "text": "Remain conscious and fighting for 1 minute. Enemies within 60 feet make a Wisdom saving throw against being frightened of you, repeating at each turn end. Halve positive innate feature costs, round up, minimum 1. Domain opening uses its own price. Track ten turns. Suspend death saves at 0, with ordinary instant death still possible. If you regain hit points and have more than 0 HP, the risk of death at the end of the minute ends. A later fall then follows normal rules. Otherwise, you die when the minute expires."
      },
      "The Northern Expedition": {
        "text": "On first activation permanently raise your technique DC by 2 before the saves. Record it once. Enemies within 90 feet make an Intelligence saving throw. Each failure gives disadvantage on attacks against your allies and makes your allies’ weapon hits against that subject deal +2d6 force. Each affected enemy repeats the Intelligence saving throw at the end of each of its turns, ending the effect on itself on a success. Multiple uses of this effect do not stack. You are not your own ally."
      },
      "Maximum · Sima Yi Turns Back": {
        "text": "All attacks against you have disadvantage. The first attack against you each round also gains advantage from The Open Gates, canceling this disadvantage. On any miss deal 4d8 psychic to the attacker and gain two Arrows. If that first attack misses, Mark its attacker. Allies cannot intentionally miss to fuel this. Opening a Domain ends this Maximum."
      },
      "The Empty Fort, Perfected": {
        "text": "When an attack made with the invitation from The Open Gates misses you, gain two Arrows, Mark the attacker, and deal 3d8 psychic damage to it. If multiple benefits apply to the same miss, use only the highest. Investigation alone cannot expose your feints or illusions. Explicit illusion-revealing magic works. Saving throws still apply."
      },
      "Phantom Ambush": {
        "text": "Choose up to PB enemies within 60 feet. Each makes an Intelligence saving throw. On a failure, the target is frightened of you until the end of its next turn and cannot take reactions until the start of its next turn. This does not cause an attack, deal damage, or generate Arrows."
      },
      "Stone Sentinel Maze": {
        "text": "Place a 40-foot cube within 60 feet. The cube is difficult terrain for enemies. Each enemy’s first attempted exit using movement each round requires an Intelligence saving throw. On a failure, the enemy stops just inside the cube and cannot move again that turn. Teleportation and forced displacement work. Never count these as voluntarily declining an approach."
      },
      "The Guqin on the Wall": {
        "text": "Each enemy within 60 feet that can hear you makes a Wisdom saving throw. On a failure, it is frightened of you while you play. It repeats the save at the end of each of its turns, ending the effect on itself on a success. Silence or stopping the music ends your Focus."
      },
      "The Open Gates": {
        "text": "Until the start of your next turn, the first attack against you has advantage. A miss grants one Arrow and Marks the attacker. Your next attack against that Mark before your next turn ends has advantage and deals +1d8 force on a hit. Remove the Mark after that attack, hit or miss. Maintain separate named Marks, never stack two on one target.\n\nEmpty approach. When you activate this feature, show one enemy an actual clear approach of up to 15 feet ending in reach of you. If it could have taken that route on its next turn and instead willingly spends at least 10 feet going around it or gives up its attack to guard against it, gain one Arrow at the end of its turn, once per round. No reward for immobility, forced movement, allies staging misses, an invented threat or the same opponent already missing this invitation. The offer expires when the enemy makes its first decision or at the start of your next turn, whichever comes first."
      },
      "Borrowed Arrows": {
        "text": "Gain one Arrow when a hostile ranged attack misses you. You can hold a number of Arrows equal to your proficiency bonus (PB). Each expires after 1 minute. Spend the oldest first.\n\nBefore activating a technique feature, spend up to PB Arrows. Each adds either 1 to the DC of the initial saving throw or 1d6 damage. You can divide the Arrows between these effects. Assign the damage dice to one damage roll against one target, using the same damage type. You cannot add damage to a feature that deals none.\n\nFor an attack against a Marked target, spend Arrows immediately before the attack roll. You cannot spend Arrows gained from the same trigger."
      },
      "The Empty Battlefield · The Unwritten Formation": {
        "text": "Open formation. Requires 1,000 refinement points. Use one open anchor and the same expansion allowance as the enclosed city. This form grants no concealment. You cannot maintain a second Domain or use a brief open expansion.\n\nUnwritten formation. At initiative count 20 after clashes simultaneously relocate each chosen hostile and willing subject inside to a different open, supported, unoccupied space you choose inside. No attack or initial save. Settle protection first. A protected hostile makes an Intelligence saving throw against your Domain DC to stay put. Unwilling neutrals and contested subjects stay where they are.\n\nSafe destinations. Everyone must fit. No shared destinations, solid interiors, midair drops or immediate harm. Leave anyone without a legal destination in place. Gain two Arrows within capacity for each hostile actually repositioned against its will. You gain no Arrows for a willing target or a failed relocation. Ordinary attacks still roll.\n\nExample. A protected archer saves and stays behind cover. The other archer moves to a legal street corner. Gain two Arrows, up to capacity."
      },
      "The Empty City · Xicheng": {
        "text": "Empty streets. At initiative count 20 after clashes the city hides you and your allies from every hostile inside until the next count or collapse, without an attack or initial save. Affected enemies cannot target you or those allies with a sight-requiring attack or technique. Areas and other senses still work. A protected enemy makes an Intelligence saving throw against your Domain DC to see through the city. A contested overlap suppresses concealment there.\n\nOpen a gate. An exposed hostile may spend an action investigating the city and repeat that Intelligence saving throw, ending concealment for itself on success. Each genuine hostile miss against you inside deals 2d8 psychic to the attacker and earns two Arrows. An attack prevented before the roll does not count as a miss. Apply the damage and Arrow gain only once per miss, even with the gate feat. A brief expansion hides occupants only for its actual window.\n\nExample. A guard cannot shoot a visible target through the city. They can investigate or center an area effect on the street. Neither decision pays Arrows just for being declared."
      }
    },
    "oda-nobunaga": {
      "Fifty Years a Dream": {
        "text": "When you drop to 0 hit points, you drop to 1 hit point instead, immediately resolve Honnō-ji: The Temple Burns Again at no CE cost (centered on yourself), and for 1 minute your weapon attacks deal +2d8 fire damage."
      },
      "The Realm Is Mine": {
        "text": "Your claims are now 30-foot radius, up to PB + 2 active. Enemies treat your claimed ground as difficult terrain, and each enemy that starts its turn in your claimed ground takes fire damage equal to your PB. No saving throw is required."
      },
      "Akechi's Lesson": {
        "text": "When a creature you can see attacks you with advantage, negate the advantage for that attack (it is made normally)."
      },
      "The Demon King's Banner": {
        "text": "Your claims are now 20-foot radius. Enemies in your claimed ground cannot hide from you or benefit from invisibility against you. Your damage bonus in claimed ground increases to PB + 2."
      },
      "The Burning of Mount Hiei": {
        "text": "Every enemy in your claimed ground must make a Dexterity saving throw against your technique DC or take 3d8 fire damage (half on success)."
      },
      "Nagashino's Thunder": {
        "text": "Volley. As an action, spend 2 CE to make a ranged technique attack (your proficiency bonus (PB) + your Strength modifier to hit, range 80/240) dealing 2d10 piercing damage.\n\nClaimed Ground. As a bonus action, spend 1 CE to claim a 15-foot radius zone centered on a point within 60 feet for 1 minute. You may maintain up to PB active claims. While you stand in claimed ground, your weapon attacks deal additional damage equal to your PB."
      },
      "Tenka Fubu: The Realm Under Heaven": {
        "text": "Claim. All ground inside counts as claimed for Tenka Fubu. Nagashino’s Thunder ignores cover inside. Apply the normal movement penalty and start-of-turn fire damage from claimed ground once each.\n\nNo land beyond. At initiative count 20 after clashes each hostile inside is enclosed by a visible border 10 feet from its current space. Until the next count or collapse it cannot willingly cross that border by moving or teleporting. No attack or initial save. This movement restriction also applies inside enclosed structures. A protected creature makes a Wisdom saving throw against your Domain DC to avoid its border.\n\nCrossing. Forced movement can displace a creature beyond its border. It can return toward its old space and act normally but cannot voluntarily move farther out. A creature can spend an action tearing down its own border, ending it early. Ordinary barrier restrictions remain. Erase old borders before placing new ones. The Borders Hold controls entry separately.\n\nExample. The archer steps back 10 feet, then reaches the seal. They can keep firing there or spend their action breaking their border to retreat."
      }
    },
    "frida-kahlo": {
      "Self-Portrait with Thorn Necklace · Thorns": {
        "text": "Gallery is active while you have CE. If an ally is damaged by an enemy in the aura, the attacker takes psychic damage equal to your proficiency bonus + your Constitution modifier without requiring your reaction. For the same wound, choose either this free backlash or the paid Exhibited Pain if eligible. The latter may be doubled. Gallery remains separate."
      },
      "The Broken Column · Gallery of Nails": {
        "text": "When an enemy within 30 feet deals damage, deal psychic damage to that enemy equal to half the damage dealt, rounded down. A Wisdom saving throw against your technique DC halves that result again. Count damage once per original target before division. If you also spend your reaction for Exhibited Pain, both effects resolve. Backlash itself cannot cause another backlash."
      },
      "Exhibited Pain": {
        "text": "When you take at least 1 point of damage from a creature’s attack or effect, deal psychic damage equal to your Constitution modifier + PB to the original source. No attack roll or save. Damage accepted through Shared Wound qualifies. Your ally never becomes the source. One triggering hit allows one response, even if an area effect also caught you."
      },
      "\"I Hope the Exit Is Joyful\" (Capstone)": {
        "text": "The Pain That Stays. When you die, a 60-foot-radius area centered where you fell lasts for 24 hours. Once per round when an ally in that area takes damage, the attacker takes psychic damage equal to your Constitution modifier plus your proficiency bonus. This requires no action or CE and allows no saving throw.\n\nAn ally who witnesses this effect and understands what happened gains advantage on saving throws against fear. All such protection ends 24 hours after your death, regardless of when the ally gained it."
      }
    },
    "medea": {
      "I Kept Every Oath · The Ledger Opens": {
        "text": "For 1 minute, when a creature within 120 feet breaks specific spoken terms within your hearing, you can use your reaction to deal 6d8 psychic damage to it. A successful Wisdom saving throw halves this damage. This applies to allies as well as enemies.\n\nYou do not need a mark or to have witnessed the original promise if the GM can verify the terms and the breach. An explicit retraction can qualify. A private thought cannot. This effect replaces other collections for the same breach and imposes no additional penalty."
      },
      "The Wedding at Corinth": {
        "text": "Name the creature enemies must engage directly, usually yourself. Disclose the Domain’s rules. At initiative count 20 of each round while the Domain is active automatically mark all exposed enemies until the next count, outside ordinary capacity. A single-use hall mark fires for 6d8 psychic plus Domain dice on any combat action other than directly engaging that person, including hiding, fleeing, casting elsewhere or aiding another. A creature does not trigger its mark by doing nothing, approaching the named creature, or targeting it directly with an attack or effect. Protected occupants gain no hall mark and suppress any existing hall mark while protected. Only one mark collects per person per incident. If both apply, resolve the hall mark and leave the private one. Contested space suppresses the law. A brief expansion includes allies under the same disclosure but cannot invent a triggering act. All hall marks clear on collapse."
      },
      "The Children’s Silence": {
        "text": "When a mark fires, before its triggering act finishes, force the marked creature to make a Wisdom saving throw. Failure silences it until the end of its next turn, blocking speech, verbal components and chants. An unfinished verbal action cannot complete. Already paid costs stay paid. The damage still happens on a save. If you spent your reaction to apply the mark using Call the Witness, you cannot use this reaction for the same event."
      },
      "The Bride’s Crown · Corinth’s Invitation": {
        "text": "Choose up to PB visible creatures. Each makes its own Wisdom saving throw against one announced trigger per creature. Ordinary capacity applies. You can now choose receiving healing or another tangible benefit from a creature as the trigger. Examples include Help, receiving temporary HP, or ending a fear effect. An offered word alone is insufficient. Resolve the benefit before the mark’s effect. All ordinary marks, including witnessed breaches, now deal 4d8. A genuine unmarked breach still needs no setup."
      },
      "Apsyrtus’s Share": {
        "text": "You can now spend 2 CE to apply a mark when you hit with any attack. Add breaking one specific spoken promise made in your presence as a fourth trigger. A mark triggered by a broken promise deals 3d8 psychic damage. Record its exact terms, intended beneficiary and an observable breach. Ambiguous promises, coercion, jokes and impossible terms never qualify. A marked attack is a curse. It does not create a promise. Call the witness. Once per round when a creature you perceive within 60 feet freely breaks a promise you witnessed, use your reaction to apply and immediately spend a free breach mark. This mark does not require a free slot or advance preparation. It replaces any mark on that creature and resolves once. If the existing mark would already fire choose one route. A single breach cannot be charged again from the same words. A fresh obligation can be witnessed later."
      },
      "The First Betrayal": {
        "text": "Choose a visible creature. Name one trigger aloud and force a Wisdom saving throw. On a failure, place an invisible mark. Alternatively on a technique attack hit spend 2 CE to mark the target without a save or action. Choose one of activating a spell or technique feature, moving willingly farther from you, or attacking someone else. Up to PB active marks, one per creature. Replace one at capacity. Each lasts to your next long rest or its first matching event. You and magic-detecting senses see gold threads. Witness lets you recognize spoken promises and oaths within 60 feet. It reveals the words and speaker, never sincerity. Collection. On a match remove the mark and deal 2d8 psychic to the marked creature. It ignores resistance acquired after marking, preserves earlier resistance and always respects immunity. No attack or counterspell. Apply disadvantage to the marked creature’s first relevant roll for that action. If there is none, add 2 CE to a feature’s CE cost. For mundane acts or inability to pay, impose disadvantage on its next attack or check through its next turn instead. No debt or forced spending of unavailable resources. Check before the action resolves. An act that later fails still counts."
      }
    },
    "nero": {
      "\"What an Artist Dies in Me\"": {
        "text": "Once per long rest, when you are reduced to 0 hit points while performing, you do not fall. You immediately take a full turn (action, bonus action, movement) with all CE costs waived, your Dirge dice are doubled for that turn, and the Audience extends to 300 feet. At the end of that turn, you die — unless you have been restored above 0 HP, in which case the performance continues uninterrupted. The final turn has its own start. Trigger it once for that drop even if the finishing turn deals further damage to you."
      },
      "The Eternal City Aflame": {
        "text": "Create a 120-foot-radius zone centered on you that moves with you for 1 minute. It does not require concentration. Your lyre cannot be destroyed while the zone lasts.\n\nThe zone is difficult terrain for hostile creatures. Each hostile creature that starts its turn inside takes 4d6 fire damage, halved on a successful Dexterity saving throw.\n\nAt the start of each of your turns, each willing ally inside gains 10 temporary HP and immunity to fear. The immunity lasts until the start of your next turn or until the zone ends, whichever comes first. Check eligibility again each turn. Temporary HP follow the normal rules."
      },
      "Symphony of Ash": {
        "text": "Immediately resolve Dirge and Anthem within 120 feet without paying the usual additional 1 CE. Dirge deals 3d6 fire and forces a Charisma saving throw against fear through the end of the listener’s next turn. Anthem grants fear immunity and advantage on the next attack until your next turn starts. This is a special beat. An already prepared Fan the Flames waits for the next ordinary beat."
      },
      "Encore of Embers": {
        "text": "Target up to three current hostile listeners. Each makes a Dexterity saving throw, taking 5d6 fire damage on a failure or half as much on a success. Failure also ignites the target for 1d6 fire at its turn start until it or an ally spends an action dousing the flames. Blocking hearing does not end the fire."
      },
      "The Critic’s Ear": {
        "text": "You know each audience member’s location even if hidden or invisible. This is not sight and never defeats total cover."
      },
      "Two programs": {
        "text": "Dirge deals 1d6 fire to each hostile listener without a save. Anthem grants 1d6 temporary HP and +1 to saves until the start of your next turn. Temporary HP never stack. Resolve each program once, even if a creature could fit both descriptions. A hostile listener is affected by Dirge instead of Anthem."
      },
      "The Audience Gathers": {
        "text": "Maintain your Performance without an action. It ends if you stop, become incapacitated or can no longer produce music, unless Sung From the Embers lets you continue through an ignited creature. The first ordinary program resolves at the start of your next turn. At the start of each of your turns choose Dirge or Anthem for free, or pay 1 CE to run both for that beat. Never pay the startup cost again while performing. Normally, you must keep playing or singing to maintain the Performance. A continuous pre-combat performance is audible and announces your presence to listeners in range unless another effect conceals it. Entering initiative never adds a beat. Resolve the next ordinary beat on your next turn start."
      }
    },
    "elizabeth-b-thory": {
      "Never Old, Never Caught": {
        "text": "You are immune to magical aging, disease, poison damage and the poisoned condition. When you would drop to 0 with at least one Year, you may spend all remaining Years and stay at 1 HP per Year spent. No cost or effect if empty. A prevented drop grants no Year or death trigger. This does not prevent outright death without a drop to 0."
      },
      "Maximum · Eternal Vintage": {
        "text": "When you unlock this Maximum, your capacity permanently increases to twice your proficiency bonus. Living enemies make a Constitution saving throw against 8d6 necrotic, half on success. Regain HP equal to the total actually lost. A qualifying target you reduce to 0 grants two Years instead of one. Count this as a single harvest from the target. This technique has no Domain of its own."
      },
      "The Countess’s Due": {
        "text": "When a living creature dies within 30 feet gain 2d8 + Constitution modifier temporary HP and, for a qualifying unharvested death, one Year. If a creature already granted a Year when reduced to 0 HP, its death grants no additional Year. A real battlefield death may give the buffer even if the Year was already earned. No staged deaths."
      },
      "The Bath Overflows": {
        "text": "Each living hostile creature within 15 feet makes a Constitution saving throw, taking 3d6 necrotic damage on a failure or half as much on a success. Heal half the sum of actual HP lost, rounded down once. Aging Presence becomes 15 feet and slows by 10 feet. Holding four or more Years adds disadvantage on Dexterity saving throws in the aura. At levels 6 through 8, you may keep a fourth Year earned by Yield. Spend or lose it first while above PB. At level 9, capacity reaches four normally."
      },
      "Drink Deep": {
        "text": "After dealing damage to a living opponent this turn, choose one actual damage event and one subject. Gain temporary HP equal to that loss before First Sip healing. Use the HP lost by one target only. Temporary HP do not stack. A hit can qualify for both Sip and Deep."
      },
      "Aging Presence and Crimson Vintage": {
        "text": "Hostile creatures within 10 feet lose 5 feet speed, minimum 0, and have disadvantage on checks to escape grapples. Once per attack, spend 1 Year before its damage roll for +1d8 necrotic. Or spend 2 Years to end one poison, one disease or one level of exhaustion on yourself. This cannot remove Burnout. No off-turn spending except the named capstone."
      },
      "Years Drunk": {
        "text": "Gain one Year when you personally reduce a living adversary to 0 in a genuine contested encounter. The GM must confirm that the adversary could genuinely influence the outcome or endanger someone. No disposable summons, allies posing as threats, captives or repeat harvests from the same life within 24 hours. Record donor and time even if immediately spent. Gaining a Year does not change anyone’s age.\n\nYield. A conscious willing participant in that conflict may instead surrender a Year to settle agreed terms. It must surrender an available action on its next turn and actually withdraw or forfeit a meaningful contested objective. Pay the Year only after both happen. A coerced declaration or a rehearsed concession provides nothing. If an opponent surrenders, harming them again cannot refill the same Year. Choose what to discard above capacity."
      },
      "First Sip": {
        "text": "When you injure a living opponent with a weapon or unarmed attack, regain HP equal to half the actual HP it lost, rounded down. Decide on the hit. Damage absorbed by temporary HP and overkill never become healing. Willing or helpless captives cannot provide healing. Constructs and undead are ineligible. Resistances and immunities apply first. A real opportunity attack on a later turn can qualify again."
      }
    },
    "attila": {
      "Flagellum Dei (Maximum)": {
        "text": "You move up to 60 feet in a straight line, passing through hostile spaces without provoking opportunity attacks. Each hostile creature within 10 feet of your path must make a Strength saving throw or take 8d6 bludgeoning damage and be knocked prone (half damage on a success, not prone). The cursed ground along your path expires after 1 hour, even at level 20. Only Hallow, wish-level cleansing or deliberate tending of the land can remove it early."
      },
      "The Horde Answers": {
        "text": "For 1 minute, willing allies within 30 feet of you gain +10 feet speed and +2 to damage rolls, and your charge bonus increases to +2d8."
      },
      "Break the Walls": {
        "text": "Move up to your speed in a straight line — you may pass through hostile spaces (Trample applies to each, once per creature) and you do not provoke opportunity attacks during this movement. Each hostile creature you pass within 5 feet of must make a Dexterity saving throw or take 4d6 bludgeoning damage and be pushed 10 feet away from your path (half damage on a success, no push). Against structures, fortifications, and barriers, roll this damage twice and use the higher total."
      },
      "Scourge's Wake & Trample": {
        "text": "A 15-foot radius around you becomes cursed ground for 1 minute.\n\nTrample (passive). While charging, you may move through a hostile creature's space. That creature must make a Strength saving throw or take 2d6 bludgeoning damage and be knocked prone. On a success, it takes half damage and is not prone. (You cannot end your move in its space.)"
      },
      "The Tread": {
        "text": "Your technique save DC equals 8 + your proficiency bonus + your Strength modifier. Cursed ground is difficult terrain for enemies and does not hinder you or your willing allies.\n\nCharge. When you move at least 20 feet in a straight line toward a hostile creature immediately before attacking it, your first melee attack that turn deals an extra 1d8 damage.\n\nScorched Step. Spaces you move through on your turn become cursed ground until the end of your next turn."
      },
      "The Grass Never Grows Back": {
        "text": "Only Scorched Step and Scourge’s Wake now create permanent cursed ground. Hallow, wish-level cleansing or deliberate tending of the land removes it. The ground from Flagellum Dei still expires after 1 hour. Once per combat, when your charge attack reduces a hostile creature to 0 HP, you may immediately move up to half your speed in a straight line toward another hostile creature and make one melee attack against a creature you reach."
      }
    },
    "baba-yaga": {
      "\"The Hut Walks at Night\"": {
        "text": "The first time the sure-hit reaches a hostile creature inside the Domain, roots restrain it without an attack roll. Each restrained creature takes 3d6 piercing damage at the start of each of its turns. At the end of each of its turns, it can make a Strength or Dexterity saving throw of its choice against your technique save DC. A success ends the restraint and prevents these roots from restraining it again during this expansion.\n\nWhile the Domain lasts, your hut can move up to 60 feet per turn instead of 30. Whenever a hostile creature inside fails a saving throw, you regain 1d8 hit points."
      },
      "The Wild Takes Back (Maximum)": {
        "text": "Create a forest in a 120-foot radius centered on you for 1 minute. The area is difficult terrain for hostile creatures. Each hostile creature that starts its turn inside makes a Dexterity saving throw. On a failure, it takes 4d6 bludgeoning damage and is restrained until the end of its next turn. On a success, it takes half damage and is not restrained.\n\nWhenever a hostile creature inside fails a saving throw against your technique, regain 2d8 hit points."
      },
      "Eat the Path & Baba's Test": {
        "text": "A 60-foot-radius area centered within 120 feet of you becomes primeval for 1 minute: it is difficult terrain and heavily obscured for your enemies only (you and your allies see through it perfectly). Each hostile creature inside must make a Wisdom saving throw or be frightened of the trees for 1 minute. A frightened creature may repeat the save at the end of each of its turns.\n\nBaba's Test (passive). Once per round, when a hostile creature fails a saving throw against your technique, you may ask it one question, and it must answer truthfully. This does not compel any further action."
      },
      "The Hut Turns": {
        "text": "Summon your Huge hut in an unoccupied space within 60 feet for 1 minute. It has AC 15 and 60 HP. At the start of each of your turns, you can move it up to 30 feet without provoking opportunity attacks. Each hostile creature within 10 feet of the hut when it moves makes a Dexterity saving throw, taking 3d6 bludgeoning damage on a failure or half as much on a success.\n\nYou can enter or exit the hut as a bonus action. You have total cover while inside. The area within 10 feet of the hut counts as your terrain and applies The Fence of Bones. If the hut is destroyed, it rebuilds at dusk.\n\nIf you have The Hut Swallows, a hostile creature that fails the trampling save also falls prone. You may immediately try to swallow it. A second Dexterity saving throw against your technique DC prevents swallowing on a success, but the creature remains prone and takes the original damage."
      },
      "The Mortar Flies & Root Grasp": {
        "text": "Gain a flying speed of 50 feet until the end of your next turn, and you do not provoke opportunity attacks while flying this way. You leave no tracks, and tracking you by non-magical means is impossible for 1 hour.\n\nRoot Grasp. As an action, spend 3 CE. Each hostile creature in a 30-foot radius centered within 60 feet of you must make a Strength saving throw or take 2d6 bludgeoning damage and be restrained by roots (half damage on a success, not restrained). A restrained creature may repeat the save at the end of each of its turns, freeing itself on a success."
      },
      "The Fence of Bones & Knock Twice": {
        "text": "Your technique save DC equals 8 + your proficiency bonus + your Wisdom modifier. Areas affected by your technique count as your terrain and never hinder you. Your hut is a Huge construct with AC 15 and 60 HP. It is immune to poison and psychic damage and rebuilds itself at dusk if destroyed.\n\nThe Fence of Bones. Create a 20-foot-radius zone of your terrain for 1 minute. It is difficult terrain for enemies. Each hostile creature that starts its turn inside takes 1d6 piercing damage.\n\nKnock Twice. You know when a creature enters your terrain even if it is invisible or silent. This sense does not require sight or hearing."
      }
    },
    "la-llorona": {
      "She Cannot Be Ended": {
        "text": "While grief exists, destruction is temporary. Once per 24 hours when destroyed, you dissolve into mist and reform at full HP at the nearest river, lake or shore when it next rains. If you are destroyed again before this use returns, remain dissolved until the first rainfall after it refreshes. Then reform at full HP at the nearest such location. For 24 hours after a creature genuinely shares its grief by weeping with you, you cannot target it, flood the area beneath it or call its names."
      },
      "The Flood Remembers": {
        "text": "For 1 minute, flood a 60-foot-radius area centered on a point within 120 feet. The area counts as your water and is difficult terrain for enemies. Each hostile creature that starts its turn inside must succeed on a Wisdom saving throw or take 3d6 psychic damage and be pulled 10 feet toward you. You gain a swimming speed equal to your walking speed and can breathe underwater."
      },
      "All Waters Are Hers": {
        "text": "Double the ranges of The Weeping, Come to the Water, and The Riverbed. Your water counts as deep enough for swimming and drowning.\n\nThe Drowning of Names. As an action, spend 10 CE. Each hostile creature in your water must succeed on a Charisma saving throw or become incapacitated for 1 minute. It can repeat the save at the end of each of its turns, ending the effect on a success. Creatures incapable of grief, including constructs and most undead, are immune."
      },
      "Drown the Sorrow & Her Children's Names": {
        "text": "Each hostile creature standing in your water makes a Constitution saving throw. On a failure, while it remains in your water, its speed is halved, it cannot breathe, and it takes 2d6 psychic damage at the start of each of its turns. A creature that needs to breathe uses normal suffocation rules and can hold its breath for 1 + its Constitution modifier minutes. Leaving your water ends the effect.\n\nHer Children’s Names. You always know the name of someone a bereaved creature has lost. If you have spoken that name, the creature has disadvantage on saving throws against The Weeping."
      },
      "Come to the Water & The Riverbed": {
        "text": "Come to the Water. As an action, spend 3 CE and choose one creature within 30 feet that can hear you. The target makes a Wisdom saving throw. On a failure, it spends its reaction to move up to 15 feet toward the nearest area of your water, stopping when it enters. You choose between equally near areas. If no such area exists, the creature moves toward you. A creature already in your water stays there. This is forced movement and does not charm the creature.\n\nThe Riverbed. As a bonus action, spend 2 CE to flood a 20-foot-radius area within 60 feet with 2 feet of water for 1 minute. This is your water and is difficult terrain for enemies."
      },
      "The Weeping & Salt Water": {
        "text": "Your technique save DC equals 8 + your proficiency bonus + your Charisma modifier. Areas flooded by your technique count as your water and are difficult terrain for your enemies. You know the name of anyone who has lost someone and can speak it in the deceased person’s voice.\n\nThe Weeping. Each hostile creature within 30 feet that can hear your wail must succeed on a Wisdom saving throw or be frightened until the end of its next turn.\n\nSalt Water. Open water within 30 feet becomes still salt water and is difficult terrain for your enemies to wade through.\n\nIf you have The River Holds the Wound, the original damage can trigger the feat. The psychic damage it deals cannot trigger another use of that feat by anyone."
      }
    },
    "the-golem-of-prague": {
      "The Golem Speaks": {
        "text": "Once per long rest, the Golem gains the following benefits for 1 minute.\n\nIt gains truesight out to 120 feet and can see through lies, disguises, illusions, and concealment. Against a creature that is lying, magically disguised, or concealed by an illusion, roll the slam’s damage dice twice and add modifiers once.\n\nOnce during this minute, when the Golem would drop to 0 HP, it drops to 1 HP instead and immediately regains hit points equal to half its maximum HP."
      },
      "Shem of Mending": {
        "text": "The Golem presses a parchment shem to its own chest: it regains 4d8 + Constitution modifier HP. Usable twice per long rest."
      },
      "Unstoppable Guardian": {
        "text": "For 1 minute, the Golem cannot be grappled, restrained, or moved against its will. It treats barricades, walls, and doors as difficult terrain. When it moves through a hostile creature’s space, that creature takes the Golem’s slam damage, halved on a successful Dexterity saving throw against the technique save DC. Each creature can take this damage only once per turn."
      },
      "Swallow the Blow": {
        "text": "When the Golem takes bludgeoning, piercing, or slashing damage, it may spend 1 CE to gain resistance to that instance of damage."
      },
      "Weight of Truth": {
        "text": "On a hit, the target must succeed on a Strength saving throw vs the technique DC or be knocked prone and pushed 10 feet. The 10-foot radius around the point of impact becomes difficult terrain for 1 minute."
      },
      "Guard the Hunted": {
        "text": "Before a creature within 30 feet takes damage, the Golem can use its reaction and spend 2 CE to move up to its speed toward the creature without provoking opportunity attacks and take that damage in its place.\n\nA hunted creature is one a hostile creature deliberately targets for harm. The first time the Golem intercepts damage for a hunted creature, it pays the usual 2 CE and imprints that creature as its ward. Later uses for that ward cost 0 CE. Intercepting damage from an incidental hazard cannot establish a ward.",
        "cost_line": "Reaction · 2 CE, or 0 CE for the imprinted ward"
      },
      "Growing Truth": {
        "text": "At the start of each of its turns in combat, the Golem grows one size step: Medium → Large → Huge (cap: Huge at Tier III). Each increase in size adds 1d8 slam damage, 15 maximum HP, and 5 feet of reach. Its weight doubles each step — floors, bridges, and ice treat it as a siege hazard (the GM determines whether a surface breaks). Growth resets when it deactivates. Out of combat, it slowly settles back toward Medium over one hour."
      },
      "Clay Fists": {
        "text": "Melee slam: +PB + Strength modifier to hit, reach 5 feet, 2d8 + its Strength modifier bludgeoning damage. The Golem's unarmed strikes count as magical for overcoming resistance."
      },
      "Command Words": {
        "text": "Any creature that knows a true command word and speaks it clearly (audible, within 60 feet of the Golem) issues one command as a bonus action: GUARD (defend a named creature or area), COME (move to the speaker), STAY (hold position, take no actions), BREAK (attack a named target or destroy a named object), KNEEL (go prone, take no actions until commanded). The Golem obeys the most recently spoken word, regardless of who spoke it. Words are learned by hearing one used as a command, by lore (DC 20 History or Arcana). It cannot be commanded to harm its imprinted ward, or to stand by while its ward takes damage.\n\nIf a GUARD command names no creature or area, the Golem widens its definition of \"threat\" the longer it goes uncountermanded, escalating until a true command word countermands it."
      },
      "The Word on the Brow": {
        "text": "The Golem's technique save DC = 8 + its proficiency bonus + its Constitution modifier. While the word EMETH stands upon its brow, the Golem cannot be charmed, frightened, possessed, or put to sleep by any means, and it is immune to psychic damage. Divination effects that would locate or identify it return only repeated instances of the word EMETH.\n\nDeactivation. Erasing the first letter (an action by a creature within 5 feet that can reach the brow; DC 18 Intelligence check or appropriate tool use under pressure) changes the word to METH (death). The Golem deactivates instantly, without a saving throw. Rewriting the letter reactivates it with its growth reset."
      },
      "No More Sabbaths (capstone, passive)": {
        "text": "The Golem has no scheduled deactivation at any level. Outside combat it retains its last size, up to Huge. Its growth limit increases to Gargantuan. Only a creature the Golem has imprinted on as a ward can erase the word on its brow."
      }
    },
    "tamamo-no-mae": {
      "The Ninth Tail": {
        "text": "Gain truesight 60 feet. Summon or rebuild actual personas as a bonus action for 1 CE each. Double the damage dice of Lantern of the Court, including before halving a shadow shot. Saves against Court Wants and Smile have disadvantage. One active revelation. When it ends, the GM banishes one existing persona for a century, even if it was dismissed or its current body was destroyed. The identity survives the loss of an ordinary body until this banishment. Cross out its identity, memories, disguise and beliefs. Lost identities never return through a new name. An ordinary slot is vacant until the next long rest, when a genuinely new identity may fill it. The separate century identity at 20 uses its own limit. No available persona means no activation."
      },
      "Tails as Lives": {
        "text": "Instead of falling, spend the use, destroy your active shadows, restore half your maximum HP rounded down, then teleport up to 120 feet to an open legal space. Apply 5 psychic per destroyed shadow to the restored body as a single simultaneous feedback event. It can drop you again. A shadow already destroyed by the original event does not deal feedback damage again. No passage through a sealed barrier."
      },
      "Wear the Shadow": {
        "text": "Choose an active persona. Adopt its remembered mannerisms, scent, voice and memories. You gain +10 to Deception checks made to impersonate that persona. Divination below 7th level sees the persona. Higher revelation may pierce it. No stolen knowledge from the person imitated beyond what that shadow has learned. A banishment ends this disguise immediately. Keep one worn identity."
      },
      "Sessho-seki’s Breath": {
        "text": "Each creature in the cone, including allies and shadows, makes a Constitution saving throw. On a failure, it takes 6d8 poison damage and is poisoned for 1 minute. It repeats the save at the end of each of its turns, ending the condition on a success. A creature that succeeds on the initial save avoids both effects. Vegetation in the area dies and cannot regrow for 1 year."
      },
      "The Court Wants": {
        "text": "One creature that can see you makes a Wisdom saving throw. On a failure, the target is charmed by you for 1 hour and counts as a courtier. You seem its most trusted or desired person without detectable magical alteration to that appearance. It cannot attack you and you have advantage on social checks involving it. As a free action on your turn choose one courtier whose senses you share until your next start or until released. A new one replaces that feed. No free control or targeting through barriers. The target repeats the Wisdom saving throw upon taking damage from you or your shadows or on witnessing you harm a loved one.\n\nCourt belief. Tie one named courtier to one shadow and write a plausible claim about who holds authority. The shadow can spend its action within 30 feet of the courtier to maintain it. Until the shadow’s next turn, when the courtier chooses between two otherwise credible instructions from your side, it gives priority to the named authority. Never force betrayal or a harmful command with this alone. Clear contradiction or a witness exposing the false face grants an immediate new save once per round before level 20. Reassigning the shadow ends its previous claim. A shadow spending its action here cannot shoot."
      },
      "Nine Shadows": {
        "text": "Make up to nine named doubles in free spaces within 30 feet. Never exceed nine active. They last until dismissed on your turn, destroyed or your long rest. AC 15, HP 5 × Charisma modifier, minimum 10, speed 30 feet. For missing saves use your unmodified ability modifiers, with no save proficiency. Each moves then takes one action immediately after you. It may Dodge, Dash, carry a message, uphold a belief or fire one Lantern using your attack bonus and 1 CE from your pool for each shot. Halve each damage type separately after rolling. No further innate actions, independent CE, reactions or gear. One activation per double, no extra attacks. All nine can fire. A destroyed shadow deals 5 psychic damage to you. Dismissal and banishment are distinct. Track wounds by persona. Dismissal never heals. Rebuild a destroyed one for 2 CE. A long rest restores unbanished faces."
      },
      "Lantern of the Court": {
        "text": "Ranged CE attack, 120 feet. On a hit deal 2d10 fire + 1d6 psychic. Ignore half and three-quarters cover. Full cover still blocks. Ignited flammable objects burn blue-white for 1 minute despite mundane extinguishing attempts."
      },
      "The Gilded Cage of Nine Tails": {
        "text": "Court etiquette. At initiative count 20 after clashes every hostile inside receives a visible seal until the next count or collapse. The seal bars attacks against you and deliberately including you in an area. No attack or initial save. Shadows, allies and the barrier remain legal targets. An accidental inclusion still resolves.\n\nAudience. At the start of a sealed creature’s turn it may bow, spending its bonus action to make a Wisdom saving throw against your Domain DC. Success lifts the seal for that turn. Failure keeps it. If it fails by 5 or more, it is also charmed by you until its next turn. A creature can always decline the audience.\n\nDefense. A protected creature instead makes that Wisdom saving throw at the count without paying a bonus action. Success prevents the seal entirely. Failure applies only the seal. Opening the Domain does not grant an immediate audience or an additional turn. Contested space suspends the seal. Breach of Etiquette has its own single trigger and save.\n\nExample. A bow fails by 2. The courtier cannot attack you that turn, but can still destroy a shadow. That attack rolls normally."
      }
    },
    "hypatia-of-alexandria": {
      "The Unburnable": {
        "text": "Every wizard and sorcerer spell allowed by your GM is always prepared, including actual cantrips. No list cap or recovery swap needed. Each regular spell retains its rules, CE price and the four high-rank limits. Spells outside the reference index use the same pricing.\n\nWhen you die, identify one patch of ashes within 1 mile of the death site. Re-form there after 24 hours unless someone reads your full true story from an accurate copy over those ashes first. Mark the site visibly for witnesses. No ashes means no anchor. Return with 1 HP and remaining resources, no duplicate items, no free rest or restored casts. Reuniting with an already restored body cancels the pending return."
      },
      "Maximum · The Burning of the Library": {
        "text": "Gain a flying speed of 60 feet, fire immunity and resistance to damage other than fire and psychic. Once per turn on your own turn, as a bonus action, cast one prepared spell at rank 5 or lower at no CE. Only a printed one-action or bonus-action spell qualifies. No reactions, long casts, ritual shortcuts or high-rank upcasts. A free cast still needs materials and follows spell timing and Focus. You cannot maintain two instances of this form. The form itself does not require Focus.\n\nUnburn. Once per activation, use an action to touch existing ashes to restore one destroyed object or text permanently. One identity, no duplicate, recharged wand, new contents, additional uses or restored consumed casting component. The GM determines the recovered information."
      },
      "Four high shelves": {
        "text": "At level 11 you can cast one rank 6 spell per long rest. You gain a separate use for rank 7 at level 13, rank 8 at level 15, and rank 9 at level 17. Consume the allowance for the actual cast rank when paying. Cast a third-rank spell at 7 and you spend the seventh-rank allowance. Interruptions, exchanges and Burnout Recovery do not restore it. A copied or restored page cannot give an extra high-rank cast. Creatures or effects duplicating your catalogue share these allowances. A genuine rank 9 spell duplicating a lesser effect is one rank 9 use. A free effect never creates a fresh spell slot, RCT pool or CE reserve."
      },
      "Scrollstorm": {
        "text": "Choose a point within 120 feet. Creatures within 40 feet of that point make a Dexterity saving throw, taking 8d6 slashing damage on a failure or half as much on a success. Ground is difficult terrain for 1 minute. One damage roll. The next entrant encounters terrain only."
      },
      "Disputation": {
        "text": "Every enemy makes an Intelligence saving throw or is refuted for up to 1 minute. It has disadvantage on attacks and saves against your spells and technique effects and cannot benefit from advantage. Each target repeats the Intelligence saving throw at the end of each of its turns, ending the effect on a success. Disputation does not penalize this repeat save. Other independent penalties can still apply."
      },
      "The Catalogue Defends": {
        "text": "When targeted by a spell or technique allowing a save, gain advantage on that save. If you succeed, its originator takes 2d8 psychic damage. This damage cannot trigger a further response or reflection. Shares your reaction with Peer Review and prepared defenses."
      },
      "Burning Scroll": {
        "text": "Make a ranged CE attack. On a hit, deal 4d8 fire damage. After resolving the damage, the target makes an Intelligence saving throw or loses one chosen resistance through the end of your next turn. No removal of immunity or retroactive increase to this hit."
      },
      "Peer Review": {
        "text": "On observing a spell or named technique activation make an Intelligence check without adding proficiency against 13 + spell rank or 10 + user PB. Success lets you name one flaw for 1 minute. Choose the next party attack or spell on that subject to ignore resistance, the next spell or technique targeting it to impose disadvantage on its saves against that activation, or learn the exact range, damage, saves and duration and tell allies freely. Immunity remains. No counterspell. Up to Intelligence modifier active reviews, minimum one, one per subject. Learned facts remain."
      },
      "The page that survived": {
        "text": "After personally witnessing the consequential loss of a text, object, defended place or living ally, record what was lost and how one available spell could have changed it. In the next 24 hours spend a minute to exchange one prepared title for that spell of an accessible rank. No CE refund or free cast. Use a given loss once. A voluntarily burnt scrap or a broken object made to supply exchanges never qualifies. This limit applies to spells prepared, not to spells known."
      },
      "The Ashen Catalogue": {
        "text": "Choose up to your character level + Intelligence modifier distinct wizard or sorcerer spells, minimum one, from ranks you can cast. There is no limit on the spells you know. Highest rank equals half character level rounded up, maximum 9. Levels 1, 3, 5, 7, 9, 11, 13, 15 and 17 open ranks 1 through 9. Record a base rank, normal casting time, components, range and Focus. The free rank-zero option before 20 only moves a handful of paper or cinder within 10 feet or makes a harmless ash impression as an action. No combat cantrip imported early.\n\nCasting cost. Pay 2 × actual cast rank in CE instead of spell slots. A spell must expressly support upcasting to gain its higher effects. Obey printed casting times, expensive and consumed components, valid subjects, saves, ranges, durations and bonus-action spell restrictions. Use your proficiency bonus (PB) + your Intelligence modifier for spell attack rolls. Your save DC is 8 + PB + your Intelligence modifier. Concentration occupies Focus. A ritual cast still pays CE. Each casting is an innate activation. No converting CE or spell slots back and forth. Do not pay twice for the same cast."
      }
    },
    "william-wallace": {
      "FREEDOM": {
        "text": "Once between the starts of your turns, without an action, you may end any or all of the following conditions on a willing creature that starts its turn within your aura. Choose charmed, frightened, paralyzed, restrained, or stunned. Mundane bonds break on entry. Magical restraints allow an immediate repeat save with advantage once per application if they normally allow a save. Once per long rest ignore one effect that would kill, banish, possess or permanently restrain you, including loss of your last aspect. If lethal damage was ignored retain at least 1 HP."
      },
      "Maximum • Freedom Is a Weapon": {
        "text": "Distribute temporary HP for losses recorded during this Maximum at full value, even if the distribution happens later. Halve ordinary entries separately as one pool. Whenever a willing creature within 60 feet of the activating body suffers a qualifying loss, that body may answer after damage with one claymore attack against the source in reach. This special response costs no ordinary reaction but requires the ability to react. Limit one per damaged creature per turn and PB total between your turn starts. Responses cannot trigger further responses. The Maximum ends if the activating body falls."
      },
      "Division": {
        "text": "At a long rest designate four distinct sites you have visited on this plane. Record the sites in a fixed order. When you have at least 4 HP, split into four aspects. Place one at each accessible site or deploy all four in separate open spaces within 30 feet. Sealed barriers prevent crossing. Choose one mode with four legal spaces.\n\nDivide maximum HP, current HP and temporary HP separately by four, giving one point of each remainder to the first bodies in the listed order. Each retains your statistics and a claymore. Assign real equipment to single bodies. Each moves at its own speed starting next turn.\n\nAll aspects share one initiative, one turn, all actions, reactions, CE, Focus, limited uses and Ledger. No fresh actions on splitting. Choose an acting body for each attack or feature. Each conscious body projects passive auras. Each activated effect has one origin. A loss in overlapping auras counts once. Each body saves, takes damage and receives healing separately. Conditions from before the split follow all four. A disabled body cannot act or project an aura.\n\nAt 0 HP a body vanishes. If the last falls before dawn you die. If at least one remains at dawn, missing bodies return at their assigned sites with 1 HP each, or adjacent to a survivor if blocked.\n\nReunite as an action at one survivor when all four bodies live. Add current HP up to your normal maximum. Combine only surviving shares of the original temporary HP grant, compare that sum to the largest single later grant still active, and keep the higher. Ongoing conditions on any body persist for their remaining durations. Carried equipment returns with you."
      },
      "Stirling Cry": {
        "text": "Willing creatures hearing you within 60 feet gain +2 on attack rolls until your next turn starts. If any recipient appears on the remembered list or has had a loss recorded in the Ledger since that payout, grant +3 to hit and +2 damage on hits instead. Repeated cries never stack."
      },
      "The Martyr’s Ledger": {
        "text": "When you roll initiative, clear the Ledger. Record actual HP lost to hostile damage by you and willing allies within 60 feet, after mitigation, temporary HP and the floor of 0. Exclude costs, friendly fire, summoned minions and deliberate self-harm. Record each loss once. Unconscious allies retain their last choice.\n\nAt the start of your turn, record who lost HP since your previous turn for Stirling Cry. Total unpaid losses, halve once and round down. Allocate that many temporary HP in whole points among willing creatures now inside, including yourself. Clear the Ledger. Unspent points disappear. Temporary HP last until your next turn start, never stack and cannot revive. Close the Ledger at combat end."
      }
    },
    "gilles-de-rais": {
      "The Courtroom at Nantes": {
        "text": "Announce the proceedings. While uncontested your fear aura extends throughout the hall. At turn starts it tests exposed hostiles as usual. Exposed hostiles may answer questions. Any other deliberate spoken utterance or deliberate lie by such a hostile incurs 3d8 psychic plus Domain dice once per speaker per turn. One statement that breaks both rules incurs one penalty. Speech still resolves, including verbal casting. Silence and gestures are legal. A willing offer to settle invites an answer. This rule does not apply The Trial at Nantes. A brief expansion allows one immediate aura save and one question without granting an additional turn."
      },
      "Maximum · Close the Books": {
        "text": "Spend all your Sin, minimum 1. Choose one creature within 120 feet. It makes a Wisdom saving throw, taking 1d12 necrotic damage per point spent on a failure or half as much on a success. On either result for 1 year you know its location and direction and it has disadvantage on saves against fear you cause. A ninth-rank Remove Curse ends this mark. Settlement still grants the protected minute. No free charges from this save."
      },
      "Mass Confession": {
        "text": "All other creatures within 60 feet, including allies, make a Wisdom saving throw. For each failed save, learn one meaningful secret the GM selects within agreed table boundaries. Creatures that fail are also frightened of you under the aura’s questioning rules for 1 minute, repeating WIS at turn end. Fear immunity prevents the fear and questioning. An applicable defense against mental reading protects the secret. This is a separate save from the aura and yields no aura Sin. Knowledge survives recovery."
      },
      "Hanged, Then Burned": {
        "text": "After resolving damage from an attacker, deal half the damage actually taken as necrotic to that attacker, Wisdom saving throw for half again. Round down twice. Environmental damage, costs you pay, and retaliatory damage do not qualify. This damage cannot itself trigger retaliation."
      },
      "The Trial at Nantes": {
        "text": "One creature makes a Wisdom saving throw. On a failure, the target is accused for 1 minute. Attacks against it have advantage. It has disadvantage on saves against your effects, except the Trial’s own escape. At each of its turn starts it takes 2d8 psychic. It repeats the Wisdom saving throw normally at the end of each of its turns, ending the effect on a success. Only one active Trial. Casting again ends the first. Settlement ends it immediately."
      },
      "Compound Interest": {
        "text": "The first eligible death on a turn earns 2 Sin in place of 1 if the creature was frightened by an effect you caused. Fear caused by another creature does not qualify. No second award for the same death."
      },
      "Spend the Page": {
        "text": "Choose one creature within 60 feet that can hear you read aloud. Pay an even number of Sin, at least 2. Deal 1d10 psychic per pair, Wisdom saving throw for half. No page or recorded name required."
      },
      "Aura of the Accused": {
        "text": "Hostiles starting a turn inside make a Wisdom saving throw. On a failure, they are frightened of you for 1 minute and repeat at each turn end. A successful save protects through the end of that creature’s next turn. An affected creature repeats only at turn end and cannot generate more Sin by failing those repeats. You may suppress or resume the aura on your turn for free.\n\nA creature frightened this way cannot deliberately lie. Once on your turn ask one brief question of an affected creature within earshot. It immediately gives a short, sincere answer to the best of its knowledge if able. Ignorance, silence imposed from outside and language barriers still matter. No compelled actions, promises or surrender."
      },
      "Debtor’s Blade": {
        "text": "Make a melee attack with the marshal’s blade against one creature within 5 feet. Add your proficiency bonus and your Strength or Dexterity modifier to the attack roll. On a hit, deal 1d8 + the chosen ability modifier slashing damage. Before rolling, spend 0–3 Sin for an extra 1d8 necrotic each on a hit. A miss still spends it. The charged strike is its own action. A normal weapon Attack with the blade is available without the rider."
      },
      "The Ledger": {
        "text": "Start at zero Sin. Your maximum Sin is 10 + twice your proficiency bonus (PB). You retain Sin across rests. Once per condition per turn gain 1 when a creature dies within 60 feet, when you witness a consequential act of cruelty, or when someone fails your aura save. Cruelty awards once per scene, adjudicated by the GM. One common event can satisfy different lines. Staged harm, expiring summons, rehearsed confessions, repeated deaths of one revived creature, and killing captives for this purpose do not grant Sin. When a real offense is witnessed or reliably disclosed, name the debtor, act and injured party on a page. A creature can hold one open page at a time. Pages and Sin are separate. Making an entry costs no action and creates no charge by itself."
      }
    },
    "genghis-khan": {
      "Nerge: The Great Hunt": {
        "text": "Designate one creature you can see as the Quarry for 1 minute. Hunt Lines form between pairs of Arban members within 30 feet of each other. When the Quarry voluntarily crosses a Hunt Line, choose one willing Arban member at either endpoint who has a reaction available. That member may use its reaction to move up to 10 feet and make one opportunity attack against the Quarry if it is then within reach. Each crossing allows only one response from that line. When three or more members form a closed polygon around the Quarry, it is Caught in the Nerge: it cannot Hide from the Arban, Disengage covers only one line-crossing per turn, and teleporting from inside to outside requires the creature to make a check using its CE ability modifier + its proficiency bonus against your technique DC, or it lands back inside.\n\nA line breaks if either of its endpoint members voluntarily moves (movement granted by the Nerge itself does not count), becomes disabled, or is separated beyond line range, and only that line's effects end. The Quarry is Caught in the Nerge only while the polygon around it is closed — if any line of the polygon breaks, the trap ends, but unbroken lines still grant their reaction attacks."
      },
      "Khagan of the Living Army": {
        "text": "You gain a third Noyan. You may transfer members between Detachments before the first Arban member acts in a round. Succession continues until all Noyans fall or the Arban dissolves.",
        "cost_line": "Passive"
      },
      "Full Tumen Doctrine": {
        "text": "The Arban grows to 10 members, with two Noyans and three Detachments, each Detachment with its own War Phase. Pause/resume inside a phase is unlimited, still within the ordinary one-turn economy — no extra movement, actions, or attacks, ever. The Horde Has No Center: if you are incapacitated, command passes to a Noyan for 1 minute.\n\nSuccession. Being killed triggers succession exactly as being incapacitated does. A successor Noyan can maintain the Knot, run the War Phase, reposition the sülde by paying their normal costs, and — at 18th level — transfer members between Detachments. A successor cannot re-form a broken Knot, plant a sülde, invoke the Nerge, open the Domain, or use The Last Tumen. At this level the succession lasts 1 minute: if you remain incapacitated when that minute expires, the Knot dissolves.\n\nMember statistics. Unless a member has its own stat block (an allied NPC or a PC), treat an Arban member as a Veteran with a spear and a shortbow, mounted if a mount is available (speed 50 feet).",
        "cost_line": "Passive"
      },
      "White and Black Sülde": {
        "text": "The White Sülde is a static command post planted where you stand; it does not move once planted. The Black Sülde is a formation anchor you may reposition up to 30 feet as a bonus action · 1 CE. Neither sülde attacks, and neither takes damage meant for others. If both are destroyed, the Knot breaks and the Arban dissolves. You may plant a replacement sülde within 5 feet of you as an action (1 CE)."
      },
      "Noyan and Detachments": {
        "text": "Designate one Knotted member as your Noyan (second-in-command). You may split the Arban into two Detachments, each with its own independent War Phase. The Yam Relay now reaches 120 feet. The White holds the command post; the Black can be repositioned as the formation moves."
      },
      "War Phase": {
        "text": "When 2 or more Mustered members' consecutive turns form a phase, each member may pause its turn once, yield to another member, and resume later within the same phase. Start- and end-of-turn effects stay pinned to the individual creature. No member ever gains extra movement, actions, or attacks from the interleave. Muster and the War Phase function only while a member is within 120 feet of you; a member beyond that distance remains in the Arban but takes its own normal initiative and cannot interleave until it returns to range."
      },
      "Muster and the Yam Relay": {
        "text": "Muster: at the start of combat, any Knotted member may abandon its rolled initiative and act on your initiative count instead. Yam Relay: you may pass a tactical thought instantly to any Knotted member within 60 feet (120 feet from 6th level), and they may reply in kind. Reporting is silent, instantaneous, and cannot be overheard by ordinary means."
      },
      "Khan's Knot": {
        "text": "Bind willing creatures into the Arban, up to your proficiency bonus in members (you always count as a member). The Knot holds until you dismiss it as a free action. Knotted members gain the Muster and the Yam Relay — and, from 3rd level, the War Phase."
      },
      "Under the Eternal Blue Sky: One World, One Tumen": {
        "text": "Open sky. Keep the vow against offensive sure-hits on unwilling creatures. Use the normal open anchor. Disclose the route. Mark three clear ground spaces inside, 20 feet apart, in order. Choose a willing conscious Arban member at the first post as courier. Put that post under the courier. The dispatch has no weight or sale value. Combat continues.\n\nTumen Phase. At initiative count 20 after clashes, each willing member inside who has yet to act this round may take their turn immediately after the count. Interleave those turns. Skip each member’s original turn that round. Each creature keeps one start, one end, one movement budget, its usual actions and reactions. The Yam carries reports instantly within the Domain through walls and barriers. Active Nerge lines reach 60 feet. Keep ordinary Focus limits.\n\nRide. Reach post two and then three on foot or mounted. A willing Arban member may hand off the dispatch to another adjacent willing member once per turn without an action. At least one handoff must occur before delivery. A rider without a conscious teammate inside can instead spend an action at the second post to seal the message. No teleporting the dispatch.\n\nIntercept. An adjacent enemy may spend an action for an Athletics or Sleight of Hand check opposed by the courier’s Athletics or Acrobatics. A higher total seizes the dispatch. If the bearer falls, leaves or teleports, drop it at their last legal space. Picking it up takes an object interaction. Either side may intercept a carrier. A contested post cannot receive delivery. No phase in a suppressed overlap.\n\nFinish. Delivery to the last post earns the Arban one final Tumen Phase at next count, then collapse. An opponent who ends their turn holding the dispatch burns it and ends the Domain immediately. If the dispatch is undelivered at the count after the third Tumen Phase, collapse. A delivery during the third round still earns the final phase. A tie on an interception leaves the bearer in control. No permanent reward or extra turn.\n\nClashes. After a clash victory, add 10% of your original refinement per Arban member for this expansion only, without compounding or stacking victories. Clear it with the route on collapse. No brief open expansion.\n\nExample. A member who acted at initiative 22 cannot take another turn at 20. A member due at 12 can take their turn at 20 to carry the dispatch to the final post."
      }
    },
    "joan-of-arc": {
      "Raise the Banner Through Fire": {
        "text": "Plant the standard. The banner's radius extends to 60 feet, and it becomes unsuppressible by ordinary fear or morale effects. Each Vowed creature gains one Miracle for the duration: convert one failed d20 roll directly necessary to keep its Vow into a success (no critical; it cannot override the impossible). The Maximum ends early if you knowingly order a sworn creature to violate its Vow."
      },
      "No One Burns Alone": {
        "text": "When a sworn ally within 60 feet would drop to 0 HP from damage taken while directly upholding its Vow, you take half the post-mitigation damage — and the ally stays standing at 1 HP. You cannot redirect damage that would kill you outright first."
      },
      "Voices at the Edge": {
        "text": "When a sworn ally within 60 feet starts its turn Charmed, Frightened, or under a comparable non-incapacitating compulsion that conflicts with its Vow, spend 1 CE — the ally immediately repeats the save. One creature per round."
      },
      "Martyr's Share": {
        "text": "When a sworn ally would fail a d20 roll tied to its Vow, take unavoidable damage equal to 2 × your proficiency bonus — and the ally rerolls the failed roll. You cannot use this on yourself."
      },
      "Raise the Standard": {
        "text": "Manifest your banner. Willing creatures within 30 feet may swear a Vow of Conviction as a bonus action: a concrete duty (hold this ground, spare the surrendered, speak truth) plus a meaningful voluntary restriction, freely chosen. Resolve: once per round, a sworn creature making a d20 roll directly to keep its Vow adds your proficiency bonus to the roll after rolling. A voluntary violation ends the Vow, deals 2 × your PB psychic damage to the violator, and the creature cannot re-swear until it finishes a short rest. Forced movement and compulsion are not voluntary betrayal."
      }
    },
    "blackbeard": {
      "A General History of the Pyrates": {
        "text": "Every known unexposed Rumor circulates simultaneously among all perceiving creatures within 120 feet. They Believe for the duration. Spectacular Exposure occurs when a Rumor’s listed Exposure condition is visibly met or someone publicly announces a successful Call the Bluff. Each witness within 120 feet of you who perceives the event may immediately make one Insight or Investigation check against your technique DC without an action. On a success, that witness rejects all circulating Rumors for 24 hours."
      },
      "Established Legend": {
        "text": "At the start of each round, choose one Rumor. Two different creatures must each publicly disprove it in the same round to fully Expose it. A creature that performs its own successful Test still gains personal immunity to the Rumor regardless."
      },
      "The Monster Outgrows the Man": {
        "text": "When a Believer flees, surrenders, or drops to 0 HP while visibly affected by one of your Rumors, each creature within 120 feet of you that perceives the event Believes that Rumor without another use of Fly the Colors."
      },
      "Tell It Again": {
        "text": "Believers who repeat your claim outside your presence spread Belief for 24 hours. A creature that believes a secondhand retelling counts as a Believer of that Rumor until the 24 hours end or it personally disproves the claim.",
        "cost_line": "Passive"
      },
      "Call the Bluff": {
        "text": "A Believer may spend an action studying one of your Rumors — an Insight or Investigation check against your technique DC. On a success, that creature gains personal immunity to the Rumor and may loudly expose it to every creature that can perceive the call."
      },
      "Rumors of the Devil": {
        "text": "Each Rumor has a specific condition for Exposure.\n\nBullets Don't Take Him — the first ranged attack each round made against you by a Believer is at disadvantage; if it still hits for 2 × your PB or more after mitigation, the Rumor is Exposed to all witnesses.\n\nNo One Escapes the Flag — a Believer that treats you as a threat spends 2 feet of movement per 1 feet moved directly away from you after the first 20 feet; if it escapes 60 feet or farther from you in one turn, the Rumor is Exposed.\n\nSmoke Is His Sight — Believers gain no defensive benefit from smoke or darkness you can see through; a creature that successfully Hides in it Exposes the Rumor to all observers."
      },
      "Fly the Colors": {
        "text": "Perform one known Rumor for every creature that can perceive you within 120 feet. A witness who has not personally disproved the claim Believes. Belief does not impose the charmed or frightened condition. You may maintain 1 active Rumor at a time (2 at 6th level, 3 at 11th). A witness who sees through a tale is immune to it for 24 hours."
      }
    },
    "timur": {
      "The Campaign Returns Home": {
        "text": "Up to your proficiency bonus in willing creatures on the network may use their reactions to relocate to any reachable Capital or Junction (up to 300 feet of traced network). The relocation grants no attack. You may destroy the segments they traveled; hostiles standing on a destroyed segment make your Burn the Road Behind save."
      },
      "All Roads Lead to Samarkand": {
        "text": "Relocate along your connected network to the Capital or any Junction within 120 feet. The relocation traces the Road continuously — severed networks block it."
      },
      "Burn the Road Behind": {
        "text": "When a hostile creature enters one of your Road segments, destroy the segment. The creature makes a Dexterity saving throw against your technique DC. On a failure, it takes bludgeoning damage equal to your proficiency bonus and fire damage equal to your proficiency bonus. Its speed decreases by 10 feet for the rest of the turn. On a success, it takes total damage equal to your proficiency bonus and retains its speed. Divide this total evenly, assigning any odd point to bludgeoning damage. Apply resistance separately to each damage type. The destroyed segment becomes ordinary difficult terrain."
      },
      "Junction Discipline": {
        "text": "Where two Road segments meet, a Junction forms. Once per turn, a willing ally that reaches a Junction may change direction and ignore opportunity attacks from one visible creature until it leaves the 5-foot Junction space."
      },
      "Lay Campaign Road": {
        "text": "While you move, convert up to 20 feet of the path you personally traverse into 5-foot-wide Campaign Road. You may maintain up to your proficiency bonus in segments (10 minutes each; oldest replaced first). Willing allies that start their movement on a connected Road treat the first 15 feet traveled along it as 5 feet. Road segments are visible cursed infrastructure, destructible by damage or terrain-clearing."
      },
      "Set Samarkand": {
        "text": "Technique DC = 8 + proficiency bonus + Intelligence modifier. Declare a 5-foot space you stand in to be Samarkand. The Capital persists for 1 hour. All Roads must stay connected to the Capital via continuous segments; a segment cut off from the Capital is just ground again."
      },
      "Empire of Roads": {
        "cost_line": "Passive"
      }
    },
    "rasputin": {
      "Tomorrow, Then": {
        "text": "Until the start of your next turn, the first damaging effect or eligible affliction on each willing creature within 30 feet is fully deferred to you — no reaction required. At the start of your next turn, you may redistribute each resulting Debt once among willing creatures within 30 feet; whatever is left stays yours. Redistributed Debts come due at the end of each new holder's next turn."
      },
      "The Impossible Man": {
        "text": "The first Postpone each round costs 0 CE. Intercession once per round requires no reaction. You may hold up to your proficiency bonus in simultaneous Debts, each with its own source and due time.",
        "cost_line": "Passive"
      },
      "Refusal to Die": {
        "text": "When a Debt comes due and would reduce you to 0 HP, split it after seeing the result: half now, half as a new Debt due at the end of your next turn. Each use reduces your maximum HP by 2 × your proficiency bonus until you finish a long rest, and you cannot use this if your maximum HP would hit 0. This is the sole exception to the no-second-postponement rule."
      },
      "Deferred Affliction": {
        "text": "Suspend a non-incapacitating condition with a duration of 1 minute or less — eligible conditions are blinded, charmed, deafened, frightened, poisoned — and carry it yourself as an Affliction Debt. At the end of your next turn it affects you for its remaining duration (minimum 1 round). Stunned, Paralyzed, Unconscious, death, and Domain sure-hits cannot be moved."
      },
      "Intercession": {
        "text": "When a willing creature within 30 feet has a Debt due before the end of its current turn, transfer the Debt to yourself — its due time becomes the end of your next turn. A Debt transfers once unless a feature says otherwise."
      },
      "Postpone": {
        "text": "Technique DC = 8 + proficiency bonus + Wisdom modifier. When you or a willing creature within 5 feet would take damage, say “not yet.” After all normal mitigation, defer up to 5 × your proficiency bonus of the final damage — record the exact amount and source as a Debt; the creature takes the remainder. The Debt comes due at the end of the holder's next turn: settlement is unavoidable damage of the recorded type — it cannot be reduced by resistance, further effects, or temporary HP; no new save; it triggers no on-damage reactions. One creature holds one damage Debt at a time. Debts outstanding when combat ends come due immediately."
      }
    },
    "alexander": {
      "To the End of the Known World": {
        "text": "Trace a 300-foot Expedition Route, 10 feet wide. It climbs walls, crosses water and gaps, and punches through one plausible mundane obstacle. Willing allies may use their reactions to move along the Route. Each supernatural barrier on the Route requires the level 6 breach check from No Barrier Is the World."
      },
      "Uncharted Route": {
        "text": "While moving toward a named Frontier or along a Passage, you can run across liquids and vertical surfaces. Gaps no wider than your remaining movement are traversable."
      },
      "First Across": {
        "text": "When you convert a Frontier by crossing it first, you may draw a weapon, interact with an object, or make one weapon attack as part of that movement."
      },
      "Name the Frontier / Make Passage": {
        "text": "At character creation, choose Strength or Dexterity as your CE ability for this technique; locked thereafter. Name one meaningful visible boundary within 60 feet as a Frontier — a doorway, a wall's edge, a riverbank, a sealed threshold, a hostile frontline. Arbitrary lines in open ground are not Frontiers. When you cross the Frontier first, the crossing becomes a Passage (1 minute; you may maintain a number of Passages equal to your PB). Willing allies crossing a Passage gain +10 feet of movement for the crossing and ignore nonmagical difficult terrain."
      }
    },
    "taira-no-masakado": {
      "The True Capital": {
        "text": "All current and new Seats become Counter-Capitals. Willing occupants automatically ignore hostile territorial non-damage rules. Resolve damaging sure-hits using Local Sovereignty. Restore each Seat destroyed during this minute at the start of your next turn with 1 HP at its last legal site for its remaining duration. Voluntary replacement, expired duration and exceeding your limit prevent restoration. Revival never refreshes a spent interception on the same count."
      },
      "Three Seats of the East": {
        "text": "You can maintain three Seats. Outside hostile Domains new Seats last 1 hour. When one enters a hostile Domain reduce its remaining duration to 1 minute if longer. Once per round after successful resistance there you may use your reaction to shift that Seat up to 15 feet, obeying the shared movement limit. No teleporting through walls. This technique grants no personal Domain."
      },
      "Maximum · New Imperial Capital": {
        "text": "Choose an existing Seat. Its radius becomes 30 feet for the effect. Once per round choose a hostile non-damage territorial rule as it affects that area. Its user must win a CE contest against you as instigator. On failure that rule cannot operate there for the rest of this round. Otherwise individual checks still apply. Damage always resolves. Opening Eastern Road to or from this Seat costs 0 CE. It still takes a bonus action to open and movement to cross. Losing that Seat ends the Maximum."
      },
      "The Head Still Flies East": {
        "text": "While you have a Seat and are alive at 0 HP, stay conscious only to speak, perceive within your Seats and open Eastern Road on your turn. Pay its usual cost. You cannot move, attack, take reactions or use other techniques. Death saves, damage at zero, incapacitation for Focus and death proceed normally. Losing your last Seat ends this exception."
      },
      "Local Sovereignty": {
        "text": "When a hostile Domain expands over an existing standard, mark it as a Counter-Capital while it stands inside. Keep its current HP.\n\nAt initiative count 20, the Seat automatically intercepts the first hostile sure-hit that affects an occupant on that count. Choose one affected occupant before damage is rolled. The Seat takes the damage that occupant would take on a failed save, subject to the Seat’s immunities. Apply any excess damage to the occupant using its normal defenses. Ignore any additional effects on that occupant. An effect that deals no damage still uses the interception. Remaining targets resolve normally. Never intercept the same share twice. Normal actions, opening effects and suppressed events are ineligible."
      },
      "Eastern Road": {
        "text": "You can maintain two Seats. Connect two Seats whose centers are within 60 feet of each other until your next turn starts. Each willing occupant can use the road once on its turn by spending 10 feet of movement to teleport to a visible unoccupied space in the other Seat. There is no additional CE cost per traveler. Travelers cannot cross closed barriers. The road closes if a Seat is destroyed or moves out of range."
      },
      "Raise a Rebel Seat": {
        "text": "At character creation, choose Wisdom or Charisma as your CE ability. Place one visible standard (a Seat) on a solid point you can reach. It controls a 10-foot radius for 1 minute. Placing another beyond your limit replaces one you designate. Each standard is a stationary object with AC equal to your technique DC, 5 × level HP, immune to poison and psychic damage. Attacks against it are possible from either side. Destruction ends it. Repositioning never heals.\n\nThe first time each round a willing occupant faces a hostile territorial effect, it may spend its reaction to make a Strength check, Wisdom check, or check using your chosen CE ability against the source DC. It uses its own modifier and does not automatically add proficiency. Success ignores that effect through the end of its next turn, or this turn if currently acting. Damage still lands. Forced movement from an area, speed reductions, silence, fear, charm compulsion and sight distortion qualify. A grapple, normal difficult terrain, a weapon hit and the physical wall of a Domain do not. Overlap gives no extra check."
      }
    },
    "emperor-sutoku": {
      "The Seating Chart, Rewritten": {
        "text": "Choose an Axis from Sovereign Becomes Commoner. For 1 minute, rank all creatures within 60 feet on that Axis. Update the ranks at each initiative count 20. Once per round, you can use your reaction to swap the current values of any two ranked creatures on that Axis. Neither value can exceed its recipient’s maximum. You cannot exchange maximum HP, ability scores, class features or techniques."
      },
      "Court of the Demon Sovereign: The World Turned Upside Down": {
        "text": "At initiative count 20, announce one Axis from Sovereign Becomes Commoner. Publicly rank every creature in the Domain by its value on that Axis. The highest and lowest creatures exchange values until the next initiative count 20. The ranking and exchange are the sure-hit. Attacks resolve normally. Creatures may deliberately lower their rank before the count."
      },
      "Sovereign Becomes Commoner": {
        "text": "Choose AC, walking speed, current CE, current HP percentage, or initiative count as the Axis. Rank creatures within 60 feet by that value. The single highest and single lowest exchange those values until the end of your next turn. Values are capped at each recipient's maxima. Max HP, ability scores, class features, and techniques are never exchanged."
      },
      "The Low Seat Speaks": {
        "text": "The Exile may refuse a beneficial effect if the Crown is also an eligible target. If the Crown accepts the effect, the Crown receives it instead, and Exchange Offices triggers immediately without costing your bonus action."
      },
      "Name Crown & Exile / Burden Upward": {
        "text": "At character creation, choose INT or CHA as your CE ability for this technique. This choice is permanent. Link two creatures within 60 feet as Crown and Exile. Unwilling targets make a Wisdom saving throw against your technique DC when named. A creature that succeeds cannot be made Crown or Exile for 1 minute. Willing targets (including yourself) need no save.\n\nYou can transfer one external non-damaging benefit from the Crown to the Exile and one external non-damaging penalty from the Exile to the Crown. Each direction is limited to once per pair per round. Before level 11, each transfer spends your normal reaction. Starting at level 11, use the reaction rules in Two Courts and, at level 18, The Throne Has No Owner. The original recipient loses the transferred effect. Damage, Stunned/Paralyzed/Unconscious, death, and Domain sure-hits are excluded."
      },
      "Two Courts": {
        "text": "You may maintain two independent Crown–Exile pairs. Each pair has one dedicated transposition reaction per round, shared between both directions. A transfer uses that pair’s reaction. You cannot use your ordinary reaction for an additional transfer."
      },
      "The Throne Has No Owner": {
        "text": "The first transfer for each pair each round costs no reaction. Use that pair’s dedicated transposition reaction to transfer in the opposite direction. Each direction remains limited to once per pair per round. Exchange Offices may be used once per round without spending a bonus action."
      }
    },
    "john-dee": {
      "What He Never Asked": {
        "text": "Ask about the current state of an established subject none of you perceives. Confirm an eligible question before spending. The GM gives one Skryer a truthful Yes or No, never Obscured. Without a witness, pay the additional 1 CE for acting as your own Skryer. The answer does not let you see or attack the subject. Correspondence applies."
      },
      "Angelic Grammar": {
        "text": "You may Consult with an action or bonus action, once per turn. You can have two Skryers. Choose which one receives the answer before asking each question. Only that witness accesses the roll and follow-up. Once each round turn the first Obscured paid reply into a short, truthful symbolic clue for that witness. No numbers, future predictions or disguised yes/no. A clue gives no roll bonus."
      },
      "Maximum · Monas Hieroglyphica": {
        "text": "Collect four distinct, clear paid Query answers about the same subject this encounter. Consult, Cross-Examination, the Castles feat and the capstone qualify. Rephrasings and logical inversions count once. The witness must share enough to state each premise. Spend that set on a single Axiom composed solely of the established facts. You can have only one active Axiom. Once per round one willing creature directly testing it may reroll a failed d20, taking the new result. You cannot reroll an unmodified confirmation or reroll the same roll again. If a premise is definitively disproved, end the Axiom and take 4 × PB psychic damage. Later change counts if the Axiom asserts the state still holds."
      },
      "Four Castles": {
        "text": "Place four visible seals within 60 feet on the corners of one square up to 30 feet per side. The area extends 30 feet upward. After a clear paid Query about a subject inside, it counts as perceptible for further questions while it remains inside, even through a wall, smoke or invisibility. The subject can leave. Attacks still need normal perception and a legal path. Clear the acquired link when the subject exits."
      },
      "The sealed question": {
        "text": "Immediately after receiving a Consult, that witness may privately ask the GM one additional objective question about the same subject under the same limits. This costs no action or CE. The reply belongs solely to that player. They can keep it secret, report it, or use a clear reply to replace the first fact for Correspondence. The extra reply gives no extra bonus or progress toward a Maximum. A witness may quietly explain the connection to the GM before using their own roll. Changing mirrors or reappointing the same Skryer does not restore this use."
      },
      "Consult the Shew-Stone": {
        "text": "As an action, spend 1 CE to ask a Query, one objective yes-or-no question about the current state of something you or your witness perceives. The GM privately gives the Skryer a truthful answer of Yes, No, or Obscured. Questions about the future, intentions, moral judgments, or inaccessible metaphysical facts are invalid. You still pay for an invalid question. Yes or No opens one Correspondence, replacing any unused answer. Until the end of your next turn, add your proficiency bonus to the first eligible d20 roll you or the witness makes using that fact, even if the roll already includes proficiency. Explain the connection before rolling. Use the bonus only once. It cannot modify a roll that requires an unmodified result, such as Black Flash confirmation. Obscured grants no bonus."
      },
      "Operator and Skryer": {
        "text": "Prepare a reflective stone and name one willing creature other than you as Skryer. It may withdraw at any time. The link works while you are conscious, within 60 feet of the Skryer and have access to the stone. Losing it suspends the link until a replacement is prepared during a rest. The Skryer (your witness) can relay, paraphrase or withhold an answer. No telepathy beyond the stated exchange. With no willing available partner, act as emergency Skryer for +1 CE per question and receive the answer directly. This grants no independent witness question."
      }
    },
    "the-count-of-saint-germain": {
      "The Seam Is the Self": {
        "text": "When an effect would identify, reveal, locate or forcibly remove your active Persona, you can redirect it to a Persona you previously destroyed. You can also do this if an effect would destroy or negate all your Personae at once. The effect is expended without affecting you. Immediately assume any maintained Persona. You can also choose one destroyed within the last 7 days, which returns early for this purpose only."
      },
      "I Was Never Here": {
        "text": "Destroy all but one of your Personae, ending every mark, bounty, curse, and tracking effect on the destroyed Personae, and teleport to a prepared token within 1 mile (a small object you planted during downtime). The surviving Persona is the only detectable identity you have."
      },
      "No Original": {
        "text": "You can maintain a number of Personae equal to your proficiency bonus. Once per turn, you can switch Personae without spending an action or CE. Divination seeking your true identity reveals your active Persona unless it targets soul continuity."
      },
      "Death of an Alias": {
        "text": "When you drop to 0 HP without dying outright, you may destroy the active Persona. If you do, stay at 1 HP, instantly assume another maintained Persona, and end one effect that targets your identity. A destroyed Persona cannot return for 7 days, and must return under a new identity."
      },
      "Prepared Life": {
        "text": "Each Persona holds one Asset prepared during downtime, such as a safehouse, cached gear (cap $100 × your level), a vehicle, forged access, or a mundane contact."
      },
      "Separate Accounts": {
        "text": "When you acquire a mark, bounty, curse or tracking effect, it applies only to your active Persona. When you switch, you can suspend one such effect per Persona. The effect resumes when that Persona becomes active again."
      }
    },
    "khutulun": {
      "The Horses Are Never Taken": {
        "text": "Ordinary holdings persist until lost in another wager. You can hold twice your proficiency bonus in ordinary holdings. Expended charges remain spent. Grand awards still last 24 hours. Explain the permanent ordinary risk before asking a creature to agree."
      },
      "Maximum · The Ten-Thousand-Horse Wager": {
        "text": "Offer a willing challenger a Grand Challenge. Agree to GM-approved Grand Stakes and put both entire purses at risk. The first contestant to win three falls wins the challenge. All consent requirements and prohibited stakes still apply. A winner holds the whole pot for exactly 24 hours as a separate award outside ordinary capacity. You cannot make this award permanent or hold two Grand Challenge awards at once. Displaying a stake does not protect it from a Grand Challenge. If the challenger refuses, you still pay the CE."
      },
      "Champion’s Purse": {
        "text": "You can hold a number of winnings equal to your proficiency bonus. Apply passive gains while held. Declare one uncovered holding as the extra price of losing in addition to your posted stake if one is available. If another contestant wins a holding, transfer it without creating a copy. Each ordinary holding expires at the current winner’s next long rest. Overflow must be re-wagered immediately with a willing party using a legal action or returned to its original owner."
      },
      "Major Stakes": {
        "text": "Add one resistance, a 30-foot movement mode, one reaction each round, one unspent limited non-Domain feature or Powerful Build. A lent reaction removes one of the loser’s reactions each round and grants one extra to the holder, maximum one extra from stakes. Never react twice to one trigger.\n\nA borrowed feature grants one use. Meet its normal requirements and use your own action, CE and DC. The feature cannot recharge while borrowed. Return it with the use expended. No technique ownership, Domains, Maximums, souls, lives, ability scores or granting further wagers through the loan."
      },
      "Minor Stakes": {
        "text": "Offer 10 feet of speed, 1 AC, 5 maximum HP, an ordinary skill or tool proficiency, +1 with one weapon or advantage on a named skill. A real divisible bonus or capacity must be available. Transfer only the stated amount. The loser cannot use it while held. If your current HP exceeds your new maximum, reduce it to that maximum. A change to maximum HP cannot heal you or reduce your maximum below 1. Lost proficiency also suspends dependent expertise. No doubled proficiency. Identical benefits never stack. Return a previous holding when accepting another beyond capacity."
      },
      "The wrestler’s step": {
        "text": "If you have no running challenge, enter a stance until your next turn. For every 2 points of proficiency bonus you have, you can drag a grappled enemy 5 feet without halving your movement. Once before the stance ends when you win a normal grapple or shove check, step 5 feet without provoking from that creature. That creature does not move with you. Never change a wager roll this way. Stance and challenge compete for the bonus action."
      },
      "First to two": {
        "text": "In wrestling both contestants must be within 5 feet and able to participate. Spend your action for opposed STR (Athletics) checks. The higher roll wins one point (a fall). Ties score nothing. The other contestant rolls without an action. Each retains their ordinary turn. A different mutually chosen skill, reach and ritual may replace wrestling. No damage, attack, grapple or automatic critical from a contest roll. The first contestant to win two falls wins. Before recording a decisive fall, allow the level 18 doubling offer.\n\nEither may concede on their turn. Voluntarily abandoning agreed conditions after accepting counts as concession. An involuntary separation pauses scoring. Restore conditions by the end of your next turn or void the wager without transfer. Interference that makes consent or resolution impossible also voids it. Maximum length 1 minute. Unfinished contests void."
      },
      "Issue the Wager": {
        "text": "At character creation, choose Strength or Charisma as your CE ability. Challenge one creature that understands you. Each party names a comparable Minor Stake and both agree to the form and victory condition before acceptance. Only one live challenge per pair and only one of yours at a time. Refusal or invalid consent ends the offer with no effect on the opponent. You still spend the CE. Do not repeat a refused offer this scene unless invited.\n\nEach side can also offer an immediate benefit it controls, such as allowing passage through its own line for one round or returning a key. Write who may cross, how far and what ends the promise. On settlement each owes the agreed benefit only if it loses. Passage means that side stands aside, allows movement and makes no opportunity attacks against those named through the end of their next turns. It gives no free movement, immunity from others or perpetual truce."
      }
    },
    "hannibal-barca": {
      "Every Field Is Cannae": {
        "text": "When you establish your Center Line, you may make it self-commanding. If you become incapacitated or leave the field, the formation persists for 1 minute, anchored on your Center ally. Roles and the Committed and Enveloped states remain in effect."
      },
      "Cannae: The Double Envelopment": {
        "text": "The line extends to 60 feet with both Wings established. Enveloped creatures treat retreat as difficult terrain and cannot Disengage against more than one role. The effect ends if a creature filling a role is incapacitated or displaced."
      },
      "Cross the Impossible Ground": {
        "text": "The Center Line can extend up to 60 feet. Each Wing expands to 15 feet. The formation ignores nonmagical difficult terrain. Once per round, you can move one endpoint 10 feet without spending an action or CE."
      },
      "Cavalry Reserve": {
        "text": "Designate one willing ally outside the formation as the reserve. Once per round, when the formation breaks, the reserve ally may use their reaction to move up to half their speed to restore the formation."
      },
      "Close the Pocket": {
        "text": "A Committed creature becomes Enveloped while within reach of the Center ally and at least one creature in each Wing. This takes no action or CE. An Enveloped creature that Disengages gains protection from only one direction per turn."
      },
      "Left & Right Wings": {
        "text": "Each endpoint of the Center Line creates a 10-foot zone called a Wing. A hostile creature across the line is Committed while each Wing contains a conscious ally. Once per round, when a Committed creature ends its movement, one ally in each Wing can move 5 feet toward it without spending an action or CE."
      }
    },
    "zheng-yi-sao": {
      "The Fleet Stands Down": {
        "text": "You can offer Amnesty to every hostile creature within 120 feet that can hear and understand the terms. Each creature that accepts is bound by the same witnessed terms for 24 hours."
      },
      "Red Flag Confederation": {
        "text": "The Fund's range becomes 120 feet. A Crew member may draw any amount for one activation, and other willing Crew may use their Reaction to contribute personal CE (up to PB each) toward one activation. These contributions can pay for Domain Expansion."
      },
      "Pension & Exit": {
        "text": "At the end of an objective, any Crew member may leave permanently and withdraw up to their contribution. During Amnesty, the Crew cannot hunt anyone who honors its terms."
      },
      "Amnesty": {
        "text": "Offer explicit surrender terms to one hostile that understands them. If accepted and witnessed, both sides are bound for 24 hours. A creature that knowingly violates the terms takes 5 × PB psychic damage and loses PB CE. Terms cannot require suicide, slavery, soul-surrender, or unrelated future obedience."
      },
      "Articles May Be Amended": {
        "text": "After a short rest, the Crew can add one new Article if every signer agrees to its wording and the GM approves."
      },
      "Article of Mutual Defense": {
        "text": "When a Crew member within 60 feet is about to roll a save or would take damage, another Crew member may use their reaction and spend 2 Fund CE to add PB to the roll or reduce the damage by 2 × PB before it is applied. The Crew member providing assistance chooses the benefit."
      },
      "General Fund": {
        "text": "Each Crew member may deposit up to PB CE (Fund cap 2 × your level + PB). Subtract the deposit from the member’s own CE. Once per turn, a Crew member within 60 feet may draw 1 CE to pay part of one legal CE cost."
      }
    },
    "yi-sun-sin": {
      "Noryang: The Battle Continued": {
        "text": "When Do Not Announce My Death triggers, the current sustains itself until the encounter ends. Once during that time, you can take a full turn through the current, including an action, a bonus action and movement."
      },
      "Myeongnyang: The Roaring Strait": {
        "text": "You can place anchors up to 60 feet apart. They create a 30-foot-wide current zone that reverses at each initiative count 20. A hostile creature entering the zone or starting its turn inside must succeed on a Strength saving throw or move 20 feet with the current. Anchored allies can ride the current without spending movement and never collide."
      },
      "Do Not Announce My Death": {
        "text": "When you drop to 0 HP while a Current effect is active, you can use your reaction to sustain the technique for 1 minute without Focus. Reversals continue and anchors persist. You take no actions. The lines can still be destroyed."
      },
      "Twelve Against Hundreds": {
        "text": "While there are at least twice as many conscious hostile creatures as allies within 60 feet, hostile saves against the lines are at disadvantage and forced movement becomes 15 feet. The effect ends the instant the condition fails."
      },
      "Crane Wing": {
        "text": "Open a second Current Line that shares one anchor with the first. An unwilling creature carried across the second line makes a Dexterity saving throw. On a failure, the second line carries it again and knocks it prone. On a success, it stops and stays standing."
      },
      "Anchor Ships": {
        "text": "Choose a number of willing creatures up to your proficiency bonus. They ignore the lines' forced movement and may ride 10 feet along the current for 5 feet of movement, once per turn each."
      },
      "Reversing Tide": {
        "text": "The line reverses direction automatically at initiative count 20 (you may spend 1 CE to prevent one reversal). The direction is always visible."
      },
      "Draw the Strait": {
        "text": "Choose two anchors within 60 feet of you and up to 30 feet apart. The line between them is a Current Line. Choose its direction. A creature crossing the line moves 10 feet parallel to it in that direction. A willing creature may accept the movement. An unwilling creature can resist it with a successful Strength saving throw."
      }
    },
    "shaka-zulu": {
      "The Bull Remembers": {
        "text": "For this formation, the Reserve can hold one other role simultaneously without gaining extra movement or reactions. Using reserve movement still requires being out of reach. When Surrounded breaks, at your next turn start with two willing members remaining, reassign the available members and fill vacant roles freely within 60 feet without a new payment. If all required positions are physically met the Chest can immediately re-establish Fixed. Reassignment adds no participants beyond those present, grants no movement and does not extend the formation’s duration."
      },
      "Maximum · The Bull Closes": {
        "text": "Requires an active assignment. Once per round when a Surrounded Quarry walks out of one member’s reach, another member can use its reaction to move up to 10 feet into the abandoned arc. Resolve the triggering step first, then check positions. This cannot cancel that step or respond to teleportation, vertical escape or forced movement. The effect ends with the formation."
      },
      "Loins Commit": {
        "text": "When another role is vacated or its holder displaced at least 15 feet in one event, the Reserve may move up to half its speed and take over that role, leaving Reserve empty. The displaced holder relinquishes the job. Movement provokes normally. Taking over a role does not grant its former holder’s position, refresh movement benefits or make the Quarry Fixed or Surrounded."
      },
      "Horns Close": {
        "text": "When the Chest hits the Quarry, each Horn can move 5 feet toward a different side of the Quarry. Each Horn can move this way once per round. The Quarry cannot make an opportunity attack on these shifts. Other threats can. A lone Horn still shifts.\n\nThe Quarry is Surrounded when Fixed with both distinct Horns in melee reach on opposite sides. For equal single squares their centres must be directly opposite across its centre. For larger spaces use opposite edges or corners and a line between the Horns through the Quarry. Once each round the first time the formation achieves or starts your turn with Surrounded, choose one member in reach to step 5 feet without provoking from the Quarry. Check these positions again after each move. Losing any required reach, moving to the same side, teleportation or vertical escape breaks Surrounded. After a teleport or vertical exit, fix again on a future Chest turn. A step cannot generate another step."
      },
      "Assign the Bull": {
        "text": "At character creation, choose Charisma or Strength as your CE ability. Select a visible hostile Quarry within range and up to four willing creatures you can see within range. You may join. Assign each participant a different role for 1 minute. Choose Chest, Left Horn, Right Horn or Loins Reserve. You need at least one participant. On your turn you can use a bonus action to assign willing creatures in range to vacant roles.\n\nOnly a new paid assignment changes the Quarry or restarts time. A member may freely withdraw at any time. Incapacitation vacates its role. If all leave, the Quarry dies or time expires, end the formation. Role changes give no refresh of a per-round benefit. Creatures with independent positions, their own turns and the capacity to agree can join. An image, token or automatic extra attack cannot."
      }
    },
    "jack-the-ripper": {
      "The World Will Not Name Him": {
        "text": "When an attempt would detect, identify or recall you, you can use your reaction to make it fail. This includes scrying, truesight, testimony and records. As part of the same reaction, you may teleport up to 60 feet to an unoccupied space you can see."
      },
      "Dear God": {
        "text": "For 1 minute, blood-coated objects and your unarmored strikes carry every known Murder Property. Blood-coated means an object that has dealt damage this encounter. Final Execution: as an action during the Maximum, make one blessed-weapon attack. On a hit it deals 8 Murder Dice + your CE modifier damage, ignoring resistance. Usable once per Maximum."
      },
      "Wider Repertoire": {
        "text": "You now have 3 property slots and a d10 Murder Die. You learn three Murder Properties.\n\nGuillotine. On a hit against an incapacitated creature, deal 3 extra Murder Dice of damage. Only one extra damage effect can apply per hit.\n\nBloodhound. When you bless the object, mark one creature you can see. Until the blessing ends, attacks with the object against that creature ignore disadvantage from losing sight of it. They still require an attack roll, a target in range and a clear path.\n\nBetrayal. After hitting a hostile creature with a melee CE attack, you can bless an object it wears or carries. You can then use a bonus action to activate the object against its owner."
      },
      "Grand Blessing": {
        "text": "You can bless a Large feature for 2 CE, a Huge feature for 4 CE or a whole structure for 6 CE. Base damage equals 2 Murder Dice for a Large feature, 4 for a Huge feature or 6 for a structure. Add your CE modifier to the damage.\n\nYou now have 2 property slots and a d8 Murder Die. You learn two Murder Properties.\n\nExecution. On a hit against a target below half its maximum HP, deal 2 extra Murder Dice of damage. Only one extra damage effect can apply per hit.\n\nGuard. Use your reaction to reduce incoming damage by 2 Murder Dice + your modifier."
      },
      "London Bridge": {
        "text": "Once per turn, you can move 5 feet without spending an action or movement. Separately, once per turn when you miss with a thrown Blessed Weapon, you can ricochet it toward a second target within 15 feet of the first. Make a new attack roll against the second target."
      },
      "Prepared Murder": {
        "text": "Bless and place up to PB objects as traps (twice PB at level 18). Pay the CE cost and choose a valid target for each trap. Each trap triggers when a creature enters a 10-foot radius of it. A trap is spotted with a Perception check against your technique DC and disabled with a successful thieves' tools check against your technique DC. A triggered trap makes one blessed-weapon attack roll against the triggering creature, using the properties assigned when you blessed the object. Only one extra damage effect can apply to the hit."
      },
      "Malicious Blessing": {
        "text": "Touch an unattended mundane object you can hold and throw. For 1 minute, it becomes a Blessed Weapon. It counts as a cursed tool and deals at least 1 Murder Die of base damage. You are proficient with it and can use Dexterity or your CE ability.\n\nYou start with 1 property slot and a d6 Murder Die. At level 6, you have 2 slots and a d8. At level 11, you have 3 slots and a d10. At level 18, you have 4 slots and a d12. Only one extra damage effect can apply per hit, regardless of the weapon’s properties. When you bless the object, choose one distinct Murder Property you know for each available slot.\n\nRazor. A hit deals 1 extra Murder Die of damage.\n\nNeedle. The weapon scores a critical hit on a roll of 19–20.\n\nAnchor. On a hit, the target must succeed on a Strength saving throw against your technique DC or have its speed halved until the end of your next turn.\n\nThread. On a hit, the target is grappled. The escape DC equals your technique DC.\n\nReturn. The weapon returns to your hand after you throw it.\n\nFalse Innocence. The weapon appears mundane to passive CE perception. Resolve active inspection against your technique DC."
      },
      "London Bridge Is Falling Down": {
        "text": "The falling verse. At initiative count 20 after clashes a spectral street object strikes each hostile inside once. Each takes one Murder Die + your Dexterity modifier slashing damage plus one set of Domain dice, without an attack or initial save. Use a d12 Murder Die at level 18. The Domain deals this damage. No bystander or puppet makes an additional attack.\n\nTemporary property. Before damage choose one for each prop. Razor adds one Murder Die. Anchor halves the victim’s speed until the next count. Thread grapples the victim until next count, with an action to escape using Athletics or Acrobatics against your Domain DC. One property per hostile, replacing its old one. Your feat The Verses Change Singers can exchange two current properties instead of assigning new ones to that pair. Swap once before impact. No double damage rider.\n\nDefense. A protected target makes a Wisdom saving throw against your Domain DC. Success halves base damage and avoids the property. A failed save receives the whole result. The objects disappear at the next count or when the Domain ends. They cannot be kept as ammunition. Ordinary Blessed Weapons still roll.\n\nExample. Anchor pinned the courier last round. Swap it with a guard’s Razor before impact. The guard is slowed this time and the courier takes one extra die."
      }
    },
    "qin-shi-huang": {
      "Tianxia, Complete": {
        "text": "For 1 minute, every hostile creature you can see has Flow Break without requiring you to target it with your Gaze. Your Tribute cap doubles for the duration."
      },
      "All Under Heaven — Throne of the First Emperor": {
        "text": "At initiative count 20, the Imperial Meridian sure-hit automatically applies Flow Break to one hostile creature.\n\nTribute of Heaven. While inside the Domain, you have no Tribute cap. Each trigger still grants Tribute only once per round.\n\nFive Forms One Emperor. Once per round at initiative count 20, you may use three different Chi You forms in sequence. Pay their CE costs without spending actions or reactions."
      },
      "King of All Beginnings": {
        "text": "Until the end of your next turn, every hostile creature and effect you can see has Flow Break. Consume any number of Flow Breaks once each. Your first Heavenly Phoenix costs 1 CE instead of 2. Your next Swallow Slash gains +1 die per Flow Break consumed (cap PB)."
      },
      "The Mandate Perfected": {
        "text": "Your Imperial Die becomes d12. Your Tribute cap becomes PB + CE modifier. You may maintain Flow Break on PB targets. Once per round, you gain 1 Tribute when you consume Flow Break."
      },
      "Terracotta Legions": {
        "text": "Raise up to your PB terracotta soldiers in unoccupied spaces you can see within 60 feet.\n\nTerracotta Soldier. AC 15, HP 30, speed 30 feet; STR 14 (+2), DEX 10 (+0), CON 16 (+3), INT 3 (−4), WIS 10 (+0), CHA 3 (−4); resistance to piercing damage; immunity to poison and psychic damage; vulnerability to bludgeoning damage.\n\nTerracotta Spear. A soldier makes an attack using your technique attack bonus. On a hit it deals 1d8 + 3 piercing damage.\n\nSoldiers act immediately after your turn. On your turn you may issue one command to the legion as a bonus action (no CE): every soldier moves up to its speed and makes one Terracotta Spear attack. A soldier that receives no command takes the Dodge action. Soldiers cannot apply Flow Break. You can have at most PB soldiers active at once. Raising a soldier beyond that cap crumbles the oldest. A soldier lasts until it is destroyed, you dismiss it (no action), or you finish a long rest."
      },
      "Swallow Slash": {
        "text": "Make a melee weapon attack using the weapon’s normal attack modifier. On a hit, deal the weapon’s normal damage plus 2 Imperial Dice. On that hit, you can spend up to 3 Tribute to add 1 Imperial Die per point spent."
      },
      "Goujian": {
        "text": "You create a CE sword (1d8).\n\nImperial Power Embrace. When Heavenly Phoenix reduces damage while Goujian is embraced, you store Imperial Dice in the blade equal to the number of dice in that reduction roll, up to a maximum of PB stored dice. Your next Swallow Slash adds all stored dice as force damage and clears the store."
      },
      "Celestial Reversal": {
        "text": "When Heavenly Phoenix reduces damage to 0, you may spend 1 Tribute and 2 CE as part of the same reaction to make an unarmed strike against an attacker within 15 feet. The strike deals 1 extra Imperial Die of force damage."
      },
      "Sovereign Sight": {
        "text": "Your Imperial Die becomes d8. You perceive Crux Stars in cursed tools, barriers, and shikigami. You may maintain Flow Break on 2 targets."
      },
      "White Tiger Crescent Moon": {
        "text": "Make a melee weapon attack. On a hit, deal 2 Imperial Dice + modifier bludgeoning damage, and the target must succeed on a Strength saving throw against your technique DC or be pushed 15 feet or knocked prone, your choice."
      },
      "Mount Tai Dragon Claw": {
        "text": "Make a melee technique attack using your proficiency bonus plus your Intelligence modifier to hit. On a hit, deal 2 Imperial Dice + your Intelligence modifier piercing damage. On that hit, you can spend 1 Tribute to reduce the target’s speed by 10 feet until the end of your next turn."
      },
      "Heavenly Phoenix": {
        "text": "Reduce incoming damage by 2 Imperial Dice + your Intelligence modifier. You can consume the attacker's Flow Break to roll 3 dice instead. If you reduce 10 or more, gain 1 Tribute. A melee attacker is pushed 5 feet."
      },
      "Drifting Tortoise": {
        "text": "Make a ranged spell attack using your CE ability against a target within 60 feet. On a hit, apply Flow Break without dealing damage."
      },
      "Tribute": {
        "text": "You can hold up to PB Tribute (PB + your CE modifier at level 18). Each point expires after 1 minute. Gain 1 Tribute when Heavenly Phoenix meaningfully reduces damage, when an attack misses because of Flow Break or when you redirect force with a Chi You form. Each trigger can grant Tribute once per round.\n\nImperial Remittance. When you hit with a weapon or technique attack, you can spend 1 Tribute without an action to deal 1 extra Imperial Die of force damage."
      },
      "Flow Break": {
        "text": "A creature affected by Flow Break subtracts 1 Imperial Die from its attack rolls and reduces its save DCs by 1. Once per application, reduce its next damage roll by 1 Imperial Die plus your Intelligence modifier. Neither the reduction nor the final damage can be less than 0. You maintain Flow Break on 1 target (2 at L6, PB at L18).\n\nApply Flow Break through the Fivefold Chi You forms, Drifting Tortoise, Heavenly Phoenix, Mount Tai Dragon Claw, White Tiger Crescent Moon, Swallow Slash. Flow Break persists while you maintain it. If you apply it beyond your target cap, the oldest maintained Flow Break ends. At the end of each of its turns, a target may make an Intelligence saving throw against your technique DC, ending Flow Break on itself on a success. Flow Break also ends on all targets if you are incapacitated."
      },
      "Crux Star Perception": {
        "text": "Technique DC = 8 + proficiency bonus + Intelligence modifier. Your technique attack bonus = proficiency bonus + Intelligence modifier. Within 60 feet, you can see Crux Stars in creatures, objects and effects without learning hidden rules.\n\nMirror-Touch Synesthesia. Whenever a creature you can see takes 10 or more damage, you take 1 Imperial Die of psychic damage. Your Imperial Die is a d6 (d8 at L6, d12 at L18). While the Gaze is active, you know whether any creature you can see is above or below half its hit points, and your Chi You form attacks score a critical hit on a roll of 19–20 against creatures suffering Flow Break."
      }
    },
    "nikola-tesla": {
      "The Current Decides": {
        "text": "Instead of grounding at your position, you may place the Ground Fault burst at any point within 60 feet of you. You also regain one expended Super Tesla Coil."
      },
      "Gematria Zone — Prison of the Gods": {
        "text": "This rules Domain has no damaging sure-hit. At initiative count 20, roll 1d6 to determine your Experiment. Completing the movement and passing the listed test advances you one Acceleration Stage. Enemies can block your path, grapple you or trigger Broken Equation.\n\nAt levels 6–10, start at Stage 0 and advance up to II. At levels 11–17, start at II and advance up to IV. At level 18, start at II, choose your Experiment directly and advance up to V. Each stage adds 10 feet to your speed. At Stage II, Tesla Step lets you make one 90° turn without breaking a Vector if both segments are at least 10 feet. At Stage III, Vectors can follow walls, ceilings and air-grids.\n\n1. Distance. Place terminals at opposite corners of the Zone. Complete one unbroken Vector of at least 30 feet ending within 5 feet of the far terminal, then succeed on a DC 15 Constitution check.\n\n2. Angle. If you are below Stage II, you gain one Tesla Step for this attempt only. Make one Tesla Step with a 90° turn and at least 10 feet per segment, then succeed on a DC 15 Dexterity (Acrobatics) check.\n\n3. Impact. End a Vector of at least 20 feet with an unarmed strike or Vector-collision attack against a creature or object at its endpoint. You succeed on a hit.\n\n4. Circuit. Complete a loop of four Vectors in one turn, ending within 5 feet of your starting point. Then succeed on a DC 15 Intelligence check.\n\n5. Boundary. Every Vector segment this turn must touch the Domain boundary. At Stage III or higher, a wall or ceiling also qualifies. Then succeed on a DC 15 Wisdom check.\n\n6. Reversal. Complete one Vector and immediately retrace it to within 5 feet of your starting point. Then succeed on a DC 15 Dexterity check."
      },
      "Acceleration Stage V": {
        "text": "Your Acceleration Stage cap becomes V. At Stage V, you can use Tesla Step a number of times per turn equal to your proficiency bonus. Each 90° turn can be in any plane."
      },
      "Super Tesla Coils": {
        "text": "You have 3 Super Tesla Coils per long rest. CE, short rests and RCT cannot restore them. To use Tesla Warp, spend a bonus action, 4 CE and 1 Coil. Teleport to a point you prepared at the end of a turn inside the Zone without interrupting your Vector."
      },
      "Domain: Gematria Zone — Prison of the Gods": {
        "text": "You gain this Domain at level 6. This rules Domain has no damaging sure-hit. At initiative count 20, roll 1d6 to determine your Experiment. Completing the movement and passing the listed test advances you one Acceleration Stage. Enemies can block your path, grapple you or trigger Broken Equation.\n\nAt levels 6–10, start at Stage 0 and advance up to II. At levels 11–17, start at II and advance up to IV. At level 18, start at II, choose your Experiment directly and advance up to V. Each stage adds 10 feet to your speed. At Stage II, Tesla Step lets you make one 90° turn without breaking a Vector if both segments are at least 10 feet. At Stage III, Vectors can follow walls, ceilings and air-grids.\n\n1. Distance. Place terminals at opposite corners of the Zone. Complete one unbroken Vector of at least 30 feet ending within 5 feet of the far terminal, then succeed on a DC 15 Constitution check.\n\n2. Angle. If you are below Stage II, you gain one Tesla Step for this attempt only. Make one Tesla Step with a 90° turn and at least 10 feet per segment, then succeed on a DC 15 Dexterity (Acrobatics) check.\n\n3. Impact. End a Vector of at least 20 feet with an unarmed strike or Vector-collision attack against a creature or object at its endpoint. You succeed on a hit.\n\n4. Circuit. Complete a loop of four Vectors in one turn, ending within 5 feet of your starting point. Then succeed on a DC 15 Intelligence check.\n\n5. Boundary. Every Vector segment this turn must touch the Domain boundary. At Stage III or higher, a wall or ceiling also qualifies. Then succeed on a DC 15 Wisdom check.\n\n6. Reversal. Complete one Vector and immediately retrace it to within 5 feet of your starting point. Then succeed on a DC 15 Dexterity check."
      },
      "Ground Fault": {
        "text": "Each creature within 10 feet makes a Dexterity saving throw against your technique DC. It takes 2d8 lightning damage on a failure or half as much on a success."
      },
      "Vector-Locked Armor": {
        "text": "All voluntary movement must follow straight paths (Vectors) of at least 10 feet. If forced to stop before moving 10 feet, you trigger Broken Equation. Your speed becomes 0 until the end of the current turn. If you are inside your Domain, also lose one Acceleration Stage. Use the length of your final uninterrupted Vector to determine your attack effects.\n\nPPP (10 feet or more). Deal 1d6 extra force damage.\n\nPPJ (20 feet or more). The target must succeed on a Strength saving throw or be pushed 15 feet along your Vector. You follow 10 feet.\n\nPPB (30 feet or more). Knock the target prone, make it drop a mundane item, suppress its reactions until the start of your next turn or give it disadvantage on its next Strength or Dexterity saving throw.\n\nMaximum Velocity (40 feet or more). Deal 3d6 extra force damage. The target must succeed on a Strength saving throw or be pushed 15 feet along your Vector and knocked prone. Overrun requires continuing another 10 feet."
      }
    },
    "simo-h-yh": {
      "The 543rd Bullet / Salvation": {
        "text": "Set your maximum and current HP to 1. You gain no hit points or temporary hit points until the shot resolves, and you cannot move voluntarily. Make one rifle attack without disadvantage. It ignores cover except total cover, ignores resistance (immunity becomes resistance), and deals no less than half its rolled damage unless the reduction comes from a Domain effect. On a hit, deal rifle damage plus 12d6 piercing damage. Then the target makes a Constitution saving throw against your technique DC or suffers a Mortal Wound — its max HP is reduced by the piercing damage dealt, until the end of your next turn. After the shot resolves, you fall unconscious and begin making death saving throws."
      },
      "The Nest Remembers": {
        "text": "When you voluntarily leave a Sniper's Nest, every enemy you are tracking advances one information stage (Unknown → Bearing → Located). Allies who spend 1 minute studying the abandoned Nest learn your tracked stages."
      },
      "543": {
        "text": "When a creature you can see falls to 0 hit points, you immediately know whether the death is true. Feigned death, regeneration, and refusals do not fool you."
      },
      "Pancreas — Ukonvasara, the Thunder That Cannot Be Stopped": {
        "text": "Reduce your max HP by 20%. Fire one Flesh Round that deals rifle damage plus 8d6 piercing damage. No creature may use a reaction in response to the shot. It ignores piercing resistance (immunity becomes resistance), and it deals no less than half its rolled damage unless the reduction comes from a Domain effect."
      },
      "Spleen — Mielikki's Interdiction": {
        "text": "When a creature you can see begins an action — including a legendary action, but not a lair action or an initiative-20 Domain effect — you may use your reaction to fire before it resolves. Reduce your max HP by 15%. If your shot leaves the target at 0 hit points or incapacitated, the triggering action never occurs."
      },
      "Liver — Lemminkäinen, Who Passed Through Death": {
        "text": "Reduce your max HP by 15%. You fire one round along a visible line out to your rifle's maximum range, making a single attack roll against every creature in the line — each creature whose AC is beaten is hit. The first hit deals an extra 3d6 piercing. Later hits deal an extra 2d6. The round ignores cover and ignores piercing resistance."
      },
      "Kidney — Ilmatar's Piercing Hail": {
        "text": "No effect, including RCT, healing or temporary hit points, can restore maximum HP sacrificed for organ rounds during the encounter. A long rest restores all sacrificed organs.\n\nReduce your max HP by 10%. Your Flesh Round deals an extra 2d6 piercing, then hail bursts 20 feet around the impact. Each creature there makes a Dexterity saving throw against your technique DC or takes 4d6 piercing (5d6 at L11, 6d6 at L18). The burst occurs at the impact point whether or not the shot hits."
      },
      "Sniper's Nest": {
        "text": "You prepare a firing position. While you remain within 5 feet of your Nest, firing your rifle does not end your Stealth. However, your shots never auto-advance a target from Bearing to Located."
      },
      "Isänmaalle Flesh Round": {
        "text": "Loading a Flesh Round costs 1 CE and PB hit points. These sacrificed hit points cannot be restored until the start of your next turn. Shots you fire while stationary (you did not move on your turn) ignore long-range disadvantage.\n\nThe Tally. Every enemy you can see is tracked independently, Unknown → Bearing → Located. Each time you hit a tracked enemy with a rifle attack, they advance one stage. Bearing: your rifle attacks against them ignore half cover. Located: your rifle attacks against them ignore three-quarters cover and add your PB to the damage roll.\n\nYour technique DC is 8 + your proficiency bonus + your Dexterity modifier. This technique has no CE ability. Use this DC for every feature that calls for your technique DC."
      }
    },
    "raiden-tameemon": {
      "Yatagarasu (The Three-Legged Crow)": {
        "text": "Requires Legs ≥ 5 Bands and striking Arm ≥ 4. Move at least 10 feet directly toward the target as part of the action. Final Migration: every Band in your Legs above 1 migrates into the striking Arm (it may exceed the 6-Band limit for this attack only).\n\nMake one direct unarmed attack. On a hit, add PB damage per Band in the striking Arm. The target must then succeed on a Strength saving throw or be pushed 30 feet, knocked prone and unable to take reactions until your next turn. Halve damage reduction from blocking or parrying.\n\nRecoil. You take 10% of your max HP as damage and the striking Arm's maximum capacity drops by 1 for the rest of the encounter (Muscular Rupture — RCT heals the HP, not the capacity). After the attack, redistribute your Bands as you choose within your capacity limits."
      },
      "The Peerless Rikishi": {
        "text": "Perfect Migration: at the start of each of your turns, redistribute any number of Bands once without an action.\n\nNo More Holding Back. Once per turn, the first strenuous use of a 5-Band region causes no Overpressure damage (6-Band regions still cause damage).\n\nForbidden Technique Mastery. The Forbidden Four no longer replace an attack when their triggering movement or grapple naturally fulfills the condition; each remains once per turn."
      },
      "Hundred Seals Release": {
        "text": "Region capacity becomes 6; Instant Migration moves 2 Bands. Forbidden Output: strenuous use of a 6-Band region deals 2×PB internal damage afterward.\n\n6-Band Arm. first direct attack per turn +3×PB damage, ignoring bludgeoning resistance.\n\n6-Band Legs. speed +30; cannot be knocked prone while grounded unless incapacitated; first leg-driven attack per turn +2×PB damage.\n\n6-Band Frame. +3 AC, advantage on Strength or Constitution saving throws; while grounded you cannot be forcibly moved unless a hostile effect wins a contest against your technique DC. Maintaining this through the end of your turn causes Forbidden Output damage."
      },
      "Full Muscle Control": {
        "text": "Max region capacity becomes 5. Overpressure: strenuous use of a 5-Band region deals PB internal damage afterward — cannot be resisted or redirected. Strenuous use (defined): any feature that adds the region's Band bonus to a roll.\n\n5-Band Arm. first direct attack per turn +2×PB damage; grapple one size larger than normal.\n\n5-Band Legs. speed +20, no running start for jumps, first leg-driven attack per turn +PB damage.\n\n5-Band Frame. +2 AC, advantage on Strength or Constitution saving throws, count one size larger vs. forced movement.\n\nInstant Migration. Once per turn before one attack, Athletics check, or Strength or Constitution saving throw, move 1 Band without an action and resolve with the new configuration.\n\nWild Boar (arm 5+ and grapple, 2 CE, replace one attack): Constitution saving throw or 2×PB + Strength or CE modifier bludgeoning, and attacks primarily using that limb have disadvantage until your next turn.\n\nMiyama (reaction, 2 CE, when hit by melee): migrate 1 Band into each Arm from legal regions; reduce the damage by the total Bands in both Arms + PB (typed as damage reduction)."
      },
      "The Forbidden Four": {
        "text": "Harite (arm 4+): on a hit, Constitution saving throw or the target loses reactions until your next turn and your next attack against it gains +2 to hit.\n\nSabaori (arms total 7+, frame 3+, requires grapple): Strength saving throw or take your unarmed damage, fall prone, and remain grappled.\n\nKannuki (both arms 4+, on a successful grapple): Strength saving throw or both arms are locked — no two-arm attacks, no hand or somatic components requiring those limbs, disadvantage to escape; repeat the save at end of turn. This only interferes with techniques requiring those limbs.\n\nTeppo (legs 4+ and arm 4+): move 10+ feet toward the target; on a hit +PB damage. The target must succeed on a Strength saving throw or be pushed 10 feet."
      },
      "Muscle Migration": {
        "text": "Move up to PB Bands between regions, obeying capacity limits."
      },
      "The Muscle Map": {
        "text": "Technique DC = 8 + proficiency bonus + Constitution modifier. You start with 12 Muscle Bands. Assign 3 each to your Left Arm, Right Arm, Legs and Frame. You move Bands without spending them. You always have 12 unless you suffer capacity damage.\n\nEach arm. 1 Band — disadvantage on arm attacks and Athletics, no two-handed support; 2 — basic function; 3 — balanced; 4 — advantage on arm Athletics, once per turn one direct attack gains +PB damage (not multiplied on crits).\n\nLegs. 1 Band — speed −20, standing costs your remaining movement; 2 — speed −10; 3 — balanced; 4 — speed +10, advantage against being knocked prone, jumps doubled.\n\nFrame. 1 Band — −2 AC, disadvantage on Constitution saving throws and vs. forced movement; 2 — −1 AC; 3 — balanced; 4 — +1 AC, advantage against forced movement and being knocked prone. This technique never modifies ability scores."
      }
    },
    "okita-s-ji": {
      "Enpi Reiten (Black Kite's Heavenly Return)": {
        "text": "Choose up to PB distinct sword techniques you know and arrange them into a sequence. Present Forms follow their normal Entry and Exit rules. Unlived Future Forms may bridge any Entry mismatch even if already SPENT. A bridging Future Form counts as selected for the distinct-technique rule. Each technique keeps its normal attack roll, damage, and effect. The Maximum’s 10 CE covers the entire sequence. No technique creates another Demon Follow-Through. After the last strike, Release ends immediately. Take damage equal to 5% of your maximum HP for every attack after the first, then apply normal Technique Burnout."
      },
      "Sword Demon of Truth": {
        "text": "Realized Future: at the end of each long rest, choose one of Hiryuu, Sharyuu, or Torao — it becomes REALIZED until the next long rest (2 CE per use, no longer becomes SPENT, must obey its printed Entry normally).\n\nPerfect Sword Time. Once per turn when a Linked sword technique hits, alter its printed Exit into one other stance (this does not count as Recenter)."
      },
      "Combination Recipe — Kisou Sandanzuki": {
        "text": "During Release, Kisoutotsu → Sandanzuki may be performed as a single uninterrupted Perfect Link despite the transition from PASSING to CENTER. Sandanzuki has advantage and ignores resistance to its slashing damage. The target cannot use reactions against that attack. On a hit, add one weapon damage die to the normal Sandanzuki damage."
      },
      "Demon Child Release": {
        "text": "Your speed bonus becomes 20 feet. Demon Follow-Through can trigger twice per turn. Increase movement granted by named techniques by 5 feet. Each Follow-Through still deals PB internal damage. When Release ends, take damage equal to 10% of your maximum HP. This damage cannot reduce you below 1 HP unless you voluntarily kept the state active after reaching half HP."
      },
      "Sword Time": {
        "text": "You gain three Future Forms. Each starts Unlived and becomes Spent on use until the next long rest. You can ignore the Entry requirement, but you still use the printed Exit. Entering from the correct stance grants the Perfect Link benefit.\n\nHiryuu (PASSING→HIGH, 0 CE): leap up to 10 feet (including vertically), one katana attack, land within 5 feet of the target. Perfect Link: the attack has advantage.\n\nSharyuu (LOW→CENTER, 0 CE): one katana attack; on a hit, rotate into another open space within 5 feet without provoking from the target, and another hostile creature within your reach takes slashing damage equal to PB. Perfect Link: the secondary damage becomes 2×PB.\n\nTorao (HIGH→CENTER, 0 CE): heavy descending katana attack; on a hit, weapon damage +2 weapon damage dice; target Strength saving throw or falls prone. Perfect Link: non-Domain damage reduction against Torao is reduced by PB.\n\nNo-Kamae (reaction, 1 CE, when missed by a melee attack): move 5 feet without provoking from that creature and choose any stance. This does not grant a Perfect Link."
      },
      "Demon Child": {
        "text": "Your speed increases by 10 feet.\n\nDemon Follow-Through. Once per turn after hitting with a named sword technique, if its Exit matches the Entry of a different named technique you know, immediately perform that technique as part of the same action and pay its normal cost. After the sequence, take PB internal damage that cannot be resisted or redirected."
      },
      "Present Swordsmanship": {
        "text": "Your four stances are HIGH, CENTER, LOW and PASSING. As a bonus action, use Recenter to choose any stance and end the current combination.\n\nPerfect Link. Every named sword technique has an ENTRY → EXIT; if the previous technique's Exit matches the next technique's Entry and it immediately follows, the second is Linked and gains its printed Perfect Link benefit. At character creation, choose DEX or WIS as your CE ability for this technique. This choice is permanent.\n\nSandanzuki (CENTER→CENTER, replace one attack, 1 CE): one katana attack; on a hit, weapon damage + one additional weapon damage die. A Perfect Link adds one more weapon damage die.\n\nRyuubiken (HIGH→LOW, replace one attack, 1 CE): on a hit, the target suffers Open Guard (−2 AC against your next sword attack before the end of your turn). Perfect Link: the target also gains no AC bonus from a reaction against that next Linked attack.\n\nKisoutotsu (LOW→PASSING, replace one attack, 1 CE): move up to 10 feet directly toward a creature (no movement spent), then one katana attack; on a hit, move up to 5 feet through or around the target if a legal destination exists. Perfect Link: the approach becomes 15 feet and does not provoke from that target."
      }
    },
    "imhotep": {
      "\"SAQQARA, THE FIRST STONE\"": {
        "text": "At initiative count 20, you can open shafts beneath up to PB hostile creatures, raise up to PB wall sections or do both. You cannot raise a wall in a creature’s space. The sure-hit guarantees the terrain changes at the points you choose. Only creatures over shafts make a saving throw. Each must succeed on a Dexterity saving throw against your technique save DC or fall 20 feet and take 2d6 bludgeoning damage. Structures raised inside the Domain cost 0 CE."
      },
      "The Seventh Stage": {
        "text": "Raise a complete step pyramid: 60-foot square base, six tiers, 60 feet tall, centered within 120 feet. Each tier carries one Law of your choice (any Court Law or inscribed Vow-fine; the fines apply per tier). Your allies treat the pyramid as normal terrain. Your enemies treat it as difficult terrain and cannot benefit from cover behind its stones. Lasts 10 minutes."
      },
      "The Architect's Vow": {
        "text": "Inscribe a Law and a penalty for violating it in a structure you raised. Announce the Law at the threshold. Creatures already inside are exempt. Creatures entering after the announcement consent. When a bound creature violates the Law, apply the penalty without a saving throw.\n\nExample penalties include 2d8 force damage for shedding blood, 1d10 force damage per round for holding a weapon drawn inside, or a mark that alerts everyone present when a creature deliberately lies.\n\nYou can maintain inscribed Laws on up to PB structures. Each Law ends when its structure falls."
      },
      "The Shaft & The Teeth": {
        "text": "Open a 10-foot-square, 20-foot-deep shaft at a point within 60 feet. Each creature there makes a Dexterity saving throw vs your technique save DC or falls (2d6 bludgeoning). Climbing out costs 20 feet of movement. The shaft fills after 1 minute.\n\nThe Teeth (passive). Your raised structures are warded. Each section gains +15 HP, and any creature that strikes a section with a melee attack takes PB force damage."
      },
      "The First Court": {
        "text": "Raise up to four connected wall sections enclosing an area up to 30 feet square. Existing walls or terrain can replace sections. Announce one Law aloud at the threshold so everyone present hears it. Creatures already inside are exempt. Creatures entering after the announcement consent to the Law. It lasts while the court stands.\n\nLaw of Stillness. The interior is difficult terrain.\n\nLaw of Weight. Ranged attacks through or into the court have disadvantage.\n\nLaw of Passage. Name the creatures permitted inside. Other creatures cannot enter but may attack the walls."
      },
      "Foundation": {
        "text": "Announce each structure aloud before raising it. Walls and courts are solid (each 10-foot section: AC 15, 30 HP). They persist for 1 minute (10 minutes at L18+), or permanently if raised during the L20 ascension. You may maintain structures whose total sections do not exceed 6 + PB. Raise wall sections within 60 feet. Each section is 10 feet long, 10 feet high, 5 feet thick. Each provides total cover. Sections must connect to the ground or to another section you raised. You may raise up to PB sections per action."
      }
    },
    "gilgamesh": {
      "The Epic Itself": {
        "text": "Once per round, before taking damage, reduce it by 2d10 + your Charisma modifier. For the duration, double all bonus radiant damage based on your proficiency bonus, including the base prototype bonus, Mortal Third and the benefit of eating the Plant of Heartbeat."
      },
      "The First King": {
        "text": "When a creature within 60 feet uses a named technique feature you have observed this encounter, make a prototype weapon attack against them. If it hits, the feature's damage is halved until the end of their next turn. Halve numerical penalties, including movement penalties, and round down. Halve each timed duration once, rounding down to a minimum of 1 round. A condition that would normally end sooner keeps its original deadline. Conditions such as stunned retain their full effect for the shortened duration. Repeat saves and instantaneous effects remain unchanged."
      },
      "Two-Thirds": {
        "text": "Divine Majority. Once per turn, before taking damage, reduce it by your proficiency bonus + your Charisma modifier.\n\nMortal Third. While below half HP, your prototype strikes deal extra damage equal to your proficiency bonus. Prototypes ignore resistance to their damage but respect immunity."
      },
      "The Bull of Heaven": {
        "text": "Move up to your speed in a straight line, passing through hostile creatures' spaces. Each creature whose space you enter makes a Strength saving throw against your technique save DC or takes 3d10 + STR bludgeoning damage and is knocked prone (half damage on a success, no prone). End adjacent to one creature whose space you entered and make a prototype weapon attack against it with advantage."
      },
      "Prototype's Edge": {
        "text": "Conjure a prototype axe, sword or spear for 1 minute. Only one prototype of each type exists. It is magical, uses its mundane equivalent’s damage and adds radiant damage equal to your proficiency bonus on a hit. All prototype damage is radiant and ignores resistance but respects immunity. The weapon vanishes when it leaves your hand.\n\nWhen a feature calls for a prototype weapon attack and you have no prototype, you can spend an additional 1 CE to conjure one during that activation.\n\nSeniority. When your prototype directly opposes a manufactured weapon or a weapon derived from a technique, including a conjured blade, shikigami’s fang or cursed tool, you have advantage on the clash or contest. Your strikes deal extra damage equal to your proficiency bonus against its wielder. Seniority does not negate the opposing weapon."
      },
      "\"URUK, THE FIRST CITY\"": {
        "text": "The first volley. At initiative count 20 after clashes each hostile inside is struck once by a spectral prototype for 2d8 + PB radiant damage plus Domain dice. No attack, action, CE or initial save. Ignore radiant resistance. Immunity still applies. This volley creates no wieldable weapons, attacks of opportunity, criticals or Black Flash.\n\nDefense. Against a protected hostile only, roll one attack at PB + your Charisma modifier against its AC. A miss deals nothing. A hit deals the normal volley damage even on a natural 20. No roll or volley reaches a suppressed overlap.\n\nTerrain. Hostiles treat the ground as difficult terrain. Blocking a strike does not remove the difficult terrain. Your ordinary weapons roll normally and The Gates Are Shut still uses its action and limit.\n\nExample. Two enemies shelter in a Basket. Roll once against each of their ACs. The other invader takes the volley without a roll."
      }
    },
    "cyrus-the-great": {
      "After repeal": {
        "text": "End continuous benefits and restrictions. Do not reverse resolved healing, damage or fines. Copies, a repaired shard, the author’s death and the end of the current arc do not reactivate or cancel the law. A replacement requires another available inscription."
      },
      "\"BABYLON OPENED\"": {
        "text": "The sure-hit requires every hostile creature inside the Domain to choose Submit or Defy. Both effects end when the creature leaves.\n\nSubmit. The creature cannot attack you or your allies and gains resistance to all damage. It can later choose Defy.\n\nDefy. The creature is marked and takes 4d10 force damage at initiative count 20 without a saving throw."
      },
      "Universal Empire": {
        "text": "Your edict radius becomes 120 feet. You may maintain three edicts simultaneously. Your Heaven-fines increase by +PB force damage. Allies who keep your edicts (taking no violating action for the edict's duration) gain +2 to all saving throws while within the radius."
      },
      "The Great Edict": {
        "text": "Mark your edict radius and announce one of the following Great Laws in full, including both alternatives. The Law takes effect after the announcement and stops affecting creatures that leave the area.\n\nA creature dealing damage inside the radius takes 3d8 force damage without a saving throw. A creature can instead lay down its weapons and take no hostile action. While it does so inside the radius, it has resistance to all damage.\n\nAlternatively, hostile creatures have disadvantage on attacks against creatures below half HP. A hostile creature can instead use its action to yield, ending hostile conditions affecting it, including charmed, frightened and similar conditions at the GM’s discretion.\n\nAt level 18, your radius reaches 120 feet, you can maintain three edicts and fines deal additional force damage equal to your proficiency bonus. The permanent Cylinder uses its own declared boundary."
      },
      "Proclaim": {
        "text": "Announce one translated minor edict aloud. State its benefit and boundary. It affects a 30-foot radius for 1 minute without concentration. Leaving the area ends the effect on that creature. Fines apply automatically when a bound creature violates the edict.\n\nOpen Gates. Allies gain 10 feet of movement.\n\nRestoration. Add your proficiency bonus each time an ally regains HP in the area.\n\nTolerance. Allies have advantage on saving throws against being frightened or charmed."
      }
    },
    "amanirenas": {
      "Meroë: The Palace of Taken Things": {
        "text": "The sure-hit immediately grants you a Trophy whenever a hostile creature inside the Domain loses a held weapon, standard, focus or similar object through destruction, dropping it, disarmament or surrender. Ignore your normal claim range. While the Domain lasts, you can exceed your Trophy limit by up to 3 and The Spoils Fight grants twice its normal bonus, up to +12."
      },
      "The Treaty of Samos": {
        "text": "Choose one creature you can see within 60 feet that has less than half its maximum HP. State one demand aloud in a single sentence. A creature that cannot understand you is unaffected. Otherwise, it chooses whether to comply.\n\nIf it accepts, it complies to the best of its ability for 1 minute without harming itself. If it refuses, it takes 8d10 psychic damage without a saving throw and you claim a Trophy from it as if you had defeated it."
      },
      "Tithe of the Dying": {
        "text": "Your claim range extends to 60 feet, and you may now claim a Trophy from any creature reduced to 0 hit points within range, regardless of who defeated it. Additionally, when you claim a Trophy, you may immediately transfer its temporary hit points from Claim the Fallen to an ally within 30 feet instead of taking them yourself."
      },
      "The Threshold": {
        "text": "Place a Trophy beneath your feet to create a 15-foot-radius Threshold that moves with you. You cannot be moved against your will and have advantage on saving throws against being frightened or charmed. Any enemy that starts its turn inside the Threshold must succeed on a Wisdom saving throw against your technique save DC or have disadvantage on attack rolls against you until the start of its next turn. Disclose these rules to affected creatures."
      },
      "The Kandake's Tithe": {
        "text": "One creature you can see within 30 feet may willingly offer a weapon, another object, a secret spoken aloud or a promise. If it does, you gain it as a Trophy (even without a defeat), and the giver cannot willingly act against you until the end of your next turn. A creature that declines suffers no effect."
      },
      "Wear the Taken": {
        "text": "Choose one Trophy you hold. When you claim it, the GM assigns a benefit based on the item. A cavalry standard grants 10 extra feet of speed, an archer’s bow grants advantage on ranged attack rolls, a champion’s blade adds 2 to melee damage rolls and a commander’s seal grants advantage on Charisma checks against soldiers. You gain the chosen Trophy’s benefit for the duration and can wear only one aspect at a time."
      },
      "Claim the Fallen": {
        "text": "When you reduce a creature to 0 hit points with an attack, or when a creature within 30 feet of you drops a weapon, standard, or focus (destroyed, disarmed, or surrendered), you may claim it as a Trophy (no action required). You can hold a number of Trophies equal to your proficiency bonus. A Trophy represents the defeated creature or lost object. Claiming a magic weapon does not grant its properties unless a feature says so. Trophies persist until you dismiss them (no action) or finish a long rest. When you claim a Trophy, you gain temporary hit points equal to your proficiency bonus + the defeated creature's proficiency bonus (if it had one)."
      }
    },
    "el-dorado": {
      "Guatavita: The Raft at the Center": {
        "text": "At initiative count 20, the sure-hit makes each hostile creature inside the Domain Gilded without a save. Each can instead take 3d10 force damage to refuse Gilding until the next initiative count 20.\n\nOnce per round while the Domain lasts, you can issue a command from The Highest Bidder as a free action. Stage III commands can contain two words."
      },
      "The Lake Returns": {
        "text": "Choose a 40-foot radius centered on a point you can see within 90 feet. Each hostile creature inside must make a Charisma saving throw against your technique save DC. On a failure it becomes Gilded at Stage II. On a success it becomes Gilded at Stage I. The area becomes difficult terrain until the end of your next turn."
      },
      "Everything Has a Price": {
        "text": "Offer one creature you can see within 60 feet a spoken bargain. Specify what it will give immediately, such as an object, action or memory, and what it will receive, such as healing, information or a Trophy-grade benefit. A creature that cannot understand you is unaffected.\n\nIf it accepts, both parties are bound and cannot willingly undo their part for 24 hours. If it refuses, it is Marked for 1 minute. Your Gilding ignores its resistance or immunity to being Gilded, but it still saves normally. Double your bonus force damage against it during that minute."
      },
      "The City": {
        "text": "Gold leaf spreads across the ground in a 30-foot radius centered on you, moving with you. The area is difficult terrain for hostile creatures. As a bonus action on your turns, you may use The Raft to any Gilded surface inside the radius without spending CE. Hostile creatures that start their turns inside the radius must succeed on a Charisma saving throw against your technique save DC or become Gilded."
      },
      "Gild the Wound": {
        "text": "When you roll initiative, choose one creature you can see. It becomes Gilded at Stage I without a save. You cannot use Appraisal on it through this effect until you touch it. Your Gilding also ignores cover."
      },
      "The Highest Bidder": {
        "text": "When you damage a Gilded creature, you can forgo the bonus force damage to advance it one Gild Stage. Its stage resets when Gilding ends.\n\nStage I (Valuable). Apply the normal Gilded effects.\n\nStage II (Priced). The creature has disadvantage on saving throws against your technique features.\n\nStage III (Sold). Once per turn, as a bonus action, issue a one-word command such as drop, kneel, halt or turn. The creature can obey or take 4d10 psychic damage for refusing. The command cannot require direct self-harm."
      },
      "The Raft": {
        "text": "Teleport up to 30 feet to an unoccupied space adjacent to a Gilded creature or object you can see."
      },
      "Appraisal": {
        "text": "You learn in one or two words what a Gilded creature you can see most wants right now. You cannot read other thoughts or appraise a creature that wants nothing."
      },
      "Dust of Guatavita": {
        "text": "Touch a creature or object within 5 feet or throw gold dust at a creature within 30 feet. A creature can avoid becoming Gilded with a successful Charisma saving throw against your technique save DC. Objects receive no save.\n\nGilding lasts 1 minute or until you dismiss it without an action. A creature can have only one application at a time. You know a Gilded target’s direction and distance. Your attacks and damaging effects against it deal additional force damage equal to your proficiency bonus."
      }
    },
    "m-ui": {
      "Te Ika-a-Māui: The Fish of Māui": {
        "text": "At initiative count 20, the sure-hit lets you pull each hostile creature inside the Domain up to 15 feet in any direction. A creature can instead anchor itself by taking 3d10 force damage to refuse the movement until the next initiative count 20.\n\nOnce per round, you can use a free action to set hooks from The Snare Remembers anywhere inside the Domain."
      },
      "The Island Comes Up": {
        "text": "Each creature in a 20-foot-radius sphere centered on a point you can see within 60 feet must make a Strength saving throw against your technique save DC. On a failure, it takes 6d10 bludgeoning damage and is dragged 20 feet toward the sphere's center. On a success, it takes half damage and is not moved."
      },
      "The Sun, Snared": {
        "text": "Choose a point you can see within 90 feet. A creature inside a 30-foot-radius sphere centered there can move up to 15 feet on its turn. If it chooses to move farther, it takes 2d10 force damage for every additional 5 feet or fraction thereof. You are unaffected."
      },
      "Through the Goddess": {
        "text": "When you are reduced to 0 hit points, you may instead drop to 1 hit point and teleport up to 30 feet to an unoccupied space you can see."
      },
      "Catch the Words": {
        "text": "When a creature you can see within 60 feet casts a spell or activates a named technique feature, pull that creature 15 feet toward you. Choose to impose disadvantage on its spell attack roll or gain advantage on the saving throw it forces. You must see the casting to catch the words."
      },
      "Fish Up an Island": {
        "text": "Choose one creature within 60 feet that is behind total cover relative to you. Leave the cover in place and pull the creature 15 feet toward you to the nearest unoccupied space with line of effect, ending its cover. A successful Strength saving throw against your technique save DC halves the distance (rounded down)."
      },
      "The Snare Remembers": {
        "text": "You set an invisible hook at a point you can see within 60 feet. The hook persists for 1 hour (you may maintain up to 3). As a bonus action, you may teleport to any set hook. You need line of effect to it but do not need to see it."
      },
      "Manaiakalani": {
        "text": "Conjure a hook that counts as a melee weapon with which you are proficient (1d8 piercing, reach 10 feet). When you hit a creature with it, you may pull the creature up to 10 feet toward you, or pull yourself up to 10 feet toward the creature. A creature may resist the pull with a successful Strength saving throw against your technique save DC."
      }
    },
    "tecumseh": {
      "The Panther Never Lands": {
        "text": "You cannot be surprised, even alone or asleep. Once per long rest replace a drop to 0 with 1 HP and move up to your speed immediately without provoking opportunity attacks. Separately once per long rest keep the aura active for 1 minute upon falling unconscious. You can still take no reactions while incapacitated."
      },
      "Maximum · The Land Held in Common": {
        "text": "For 1 minute the aura reaches 300 feet. When a member takes damage, you may propose a split among willing members after the original target’s defenses and before temporary HP. Assign the whole amount in integers. Each participant including the original target can take at most half rounded down. An odd amount requires at least three recipients. If impossible, leave the original hit intact. No second resistance, reductions, reflections, redirection or further split. Spend each recipient’s own temporary HP. Each makes any applicable Focus check on its share.\n\nOnce per member during this Maximum, a member who drops to 0 HP inside the aura immediately stabilizes. At the start of your next turn, that member returns to 1 HP if still alive at 0 HP. Mark the rescue when used. Pending returns survive the end of this activation. Further hits can still kill."
      },
      "The Comet Returns": {
        "text": "Name up to PB willing members. While in the aura these gain +2 on attacks and saves. Shared Strikes costs 1 CE and can occur twice per round on different triggering hits. For the second, another named member spends the caller reaction in your place. You pay CE. The responding Steel member still pays its own reaction.\n\nWhen a named member reduces a genuine enemy to 0 HP, the other named members may gain temporary HP equal to half the damage of the final hit, rounded down. Staged defeats do not qualify. These temporary HP replace existing temporary HP."
      },
      "No Tribe Stands Alone": {
        "text": "Extend the aura to 120 feet. Opportunity attacks against members moving inside have disadvantage. On a forced move another willing member in the aura may take the same distance and direction instead with no action. The path must be legal from the substitute’s position. Damage and restraint do not transfer. Only one substitution is allowed per move. Footing can shorten the final move once."
      },
      "Shared Strikes": {
        "text": "After a member hits with an attack, spend your reaction and CE. A different willing member offering Steel spends its own reaction to make one legal weapon attack against the same target. The caller and responder must use separate reactions. Extra Attack does not apply. Shared Strikes cannot trigger from another Shared Strike, an attack it grants or a similar chain of orders."
      },
      "Panther’s Crossing": {
        "text": "Mark a visible point within 120 feet with a streak visible for miles. At the start of your next turn, each creature within 10 feet of that point makes a Dexterity saving throw. On a failure, it takes 3d8 + your Charisma modifier force damage. On a success, it takes half as much. Resolve simultaneous marks separately at that start, then clear them. A mark already placed resolves even if you fall."
      },
      "Watch, footing or steel": {
        "text": "Watch. When you lay a Crossing mark, a watcher who sees it may use its reaction to move one willing adjacent member 5 feet away from the mark, to an open space without provoking opportunity attacks.\n\nFooting. A member can use its reaction to reduce another adjacent member’s forced displacement by 5 feet.\n\nSteel. Starting at level 3, this member can respond to Shared Strikes. Members may offer the same service independently. No reaction can both move and strike."
      },
      "The Confederacy": {
        "text": "You and willing creatures within 60 feet share simple silent signals such as direction, warning or “now.” If any conscious member senses the danger, members cannot be surprised. When a member takes damage, you know its source’s direction and distance, without learning its identity or overcoming cover. At an actual broken treaty site recognized by the GM, range becomes 120 feet, Shared Strikes costs 1 CE and you have advantage on Charisma checks. No stacking radius increases. Loss of consciousness suspends this aura unless a feature says otherwise.\n\nPledges. A member may offer one service when joining and at the start of each of its turns. It can withdraw the offer or leave the Confederacy freely before committing. No pledge is needed for passive shelter. A member may decline any use. Only one use of each offered service per person per round. No pledge creates a reaction."
      },
      "The Confederacy Assembled": {
        "text": "Shared sight. When the Domain opens, willing occupants gain temporary HP equal to your Charisma modifier + PB, minimum 1, once. While the uncontested law applies they join the Confederacy, gain +2 on attacks and saves, and one Shared Strike per round costs 0 CE. The +2 bonus does not stack with The Comet Returns. That feature still permits a second Shared Strike for 1 CE. Spend each required reaction normally.\n\nReveal. At initiative count 20 after clashes each hostile inside is revealed to every member without an attack, initial save or action. Until next count or collapse they cannot hide or benefit from invisibility against members. Each member knows their current space. Walls still block sight and effects through them. No automatic weapon hit or extra Shared Strike.\n\nDefense. A protected hostile or one in contested space is excluded from the reveal. Protection gained later masks it locally while maintained. A brief expansion grants the opening buffer and one reveal only for its actual window.\n\nExample. An invisible scout is exposed at the count. Two members can see the scout while a third, behind a wall, knows the square but cannot shoot through solid stone."
      }
    },
    "tr-ng-tr-c": {
      "Catch the blow": {
        "text": "Once per long rest, when a hit would reduce you to 0 HP while your echo is present, you can stay at 1 HP. The echo takes all damage beyond that point, even if the damage exceeds its remaining HP. If destroyed, the echo returns normally at half HP. Its return does not restore this use."
      },
      "The River’s Verdict": {
        "text": "When destroyed, the echo returns at the start of your next turn with half its maximum HP (normally 40). Place it in an unoccupied space within 30 feet or the nearest legal space. This costs no action or CE. If you pay to manifest the echo first, cancel this return. Dismissal never triggers a return. Destruction can still trigger The Fallen Sister’s Share if available."
      },
      "The Fallen Sister’s Share": {
        "text": "Once per short rest when the echo is destroyed, you can gain +2 to attack rolls and +1d8 damage until the end of your next turn. For 1 minute, you can manifest the echo again as a bonus action for 1 CE. Doing so restores its full HP. Before level 20, a destroyed echo remains absent until you manifest it again. Voluntary dismissal grants neither benefit."
      },
      "Domain Expansion: HÁT MÔN — WHERE THE SISTERS RULED": {
        "text": "The river rises. At initiative count 20 after clashes each chosen hostile inside takes 4d8 slashing plus Domain dice and loses its reactions until the next count or collapse. No attack or initial save. The sure-hit excludes surrendering and defenseless creatures. The echo need not be present.\n\nDefense. A protected creature makes a Dexterity saving throw against your Domain DC for half damage and keeps its reactions on success. Exposed enemies have disadvantage on Wisdom saving throws while inside. Protection or contested space suppresses that penalty locally.\n\nAttacks and commands. You may strike twice with your Attack action. One ordinary bonus-action command lets a manifested echo strike twice. Roll the attacks. Keep the normal command timing and refusal. The event grants no duet trigger, echo action, free manifestation or extra command. The Queen’s Elephant and The Herd Wheels keep their saves.\n\nExample. Your echo was destroyed. The river still takes enemy reactions. Spending your bonus action to restore her leaves no command to attack on that turn."
      }
    },
    "yaa-asantewaa": {
      "Domain Expansion: THE WAR OF THE GOLDEN STOOL": {
        "text": "This Domain is enclosed. Its sure-hit makes each willing creature inside a Host member. Members are immune to charm, fear and compulsion while inside. When a hostile effect would compel a member, the effect fails and its source takes 4d8 psychic damage, halved on a successful Wisdom saving throw against your technique save DC.\n\nThe sure-hit also suppresses each enemy’s control of summoned, controlled or compelled creatures for the duration. Those creatures attack only in self-defense. Command-type technique features cost twice as much CE.\n\nWhen the Domain ends, control resumes for minions still present if the original control effect has time remaining. Expired effects do not resume."
      },
      "Maximum: THE STOOL ITSELF (action, 10 CE, once per long rest)": {
        "text": "For 1 minute, you cannot be moved against your will and cannot be charmed, frightened, compelled, or possessed. The Host aura extends to 300 feet. Any hostile creature entering the aura for the first time makes a Wisdom saving throw against your technique save DC or has its command-type features suppressed while inside (repeating the save at the end of each of its turns)."
      },
      "The Queen-Mother's Levy": {
        "text": "Up to PB willing creatures within 120 feet join the Host for 1 hour, regardless of distance. They count as within the aura for all features."
      },
      "War of the Golden Stool": {
        "text": "For 1 minute, when a hostile effect would charm, frighten or compel a willing Host member, you can spend 2 CE when the effect reaches that creature. If you pay, the effect fails against the member without a save. Otherwise, resolve it normally. Each source of an effect you prevent this way takes psychic damage equal to your Charisma modifier + your proficiency bonus, at most once per round per source."
      },
      "The Stool Is Not for Taking": {
        "text": "The Host aura extends to 120 feet. Hostile summoners and controllers in the aura must make a Wisdom saving throw against your technique save DC at the start of each of their turns or lose control of their minions for that turn. The affected minions act on instinct, take no orders, and will not attack except in self-defense."
      },
      "The Council's Shame": {
        "text": "Speak aloud. Each enemy within 60 feet that can hear you makes a Wisdom saving throw against your technique save DC. On a failure, until the end of your next turn it cannot use features that charm, frighten, or compel other creatures, and creatures it currently controls via technique or magic act independently (they will not attack except in self-defense). This does not compel the affected creatures."
      },
      "Not in My Name": {
        "text": "Once per round, when a hostile effect would force a willing Host member to attack or move, you can use your reaction to let the member choose to do nothing instead. Apply the other consequences of the effect normally."
      },
      "Plant the Banner": {
        "text": "Plant your war banner at a point within 30 feet. The Host aura anchors to the banner (60-foot radius) for 1 hour or until you move it as a bonus action. While you hold the banner yourself, the radius is 90 feet."
      },
      "The Unconscripted": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Charisma modifier. Willing creatures within your 60-foot aura form the Host. While inside the aura, members cannot be charmed or frightened and have advantage on saves against forced actions or movement. This protection costs no CE.\n\nAt a site of Ashanti significance, such as Kumasi, Ejisu or the Seychelles exile house, your aura extends to 120 feet, Not in My Name costs 1 CE and you have advantage on Charisma checks."
      }
    },
    "askia-muhammad": {
      "The Record Outlives the Ruler": {
        "text": "For 1 minute after unconsciousness or death, the roster and already issued benefits persist within their existing ranges and remaining durations. Hold the last ordinary district layout in place even through loss of Focus, up to its original expiry. You cannot issue new orders, take reactions or maintain a Domain. If you recover and resume Focus elsewhere, end the suspended layout.\n\nOnce per long rest when you would drop to 0 HP, drop to 1 HP instead. Then all enrolled allies within 60 feet gain INT + PB temporary HP, minimum 1. This does not trigger a fall."
      },
      "The Empire Administered": {
        "text": "Exposed willing occupants count as enrolled inside the Domain. All four districts cover the entire Domain. Each recipient gains all four benefits on entry and renews them at the start of each of its turns. Reentering in the same round grants no extra use of South or West.\n\nAt the start of each of your turns, roll 1d8 + your Intelligence modifier (minimum 1) once. Offer that many temporary HP to each enrolled ally inside. Use this amount even at level 18.\n\nExposed enemies have half speed, cannot take reactions and have disadvantage on their first attack each round. No save applies. Protection, a suppressed overlap or leaving the Domain immediately ends these rules and ongoing district benefits for affected creatures. This does not trigger Stuck in Committee. A brief expansion grants no extra start of turn."
      },
      "Maximum · The Pilgrim’s Return": {
        "text": "For 1 minute enrolled allies within 300 feet gain +2 AC, attacks and saves. The +2 replaces the Rolls’ +1. The AC bonus from North applies separately. The Granaries can be a bonus action. On an enrolled ally’s failed save in that radius you can spend your reaction and 3 CE to allow one reroll. Take the new result. You cannot reroll the new result."
      },
      "The Standing Army": {
        "text": "For 1 minute when an enrolled ally within 120 feet uses its own movement, a different such ally can use its reaction to move up to half its speed. When one hits an enemy in that range with an attack, a different such ally can use its reaction to make one legal weapon attack on the same target, once per responding ally per round. One responder to each event. Ordinary movement may provoke. Ordered movement, forced movement, response attacks and follow-ups granted by other leaders cannot trigger this feature. A reaction spent moving cannot also attack."
      },
      "Held in Committee": {
        "text": "Up to PB enemies make an Intelligence saving throw. On a failure, the target’s speed is halved and it cannot take reactions until the end of your next turn. It retains its turn and chooses its actions. Your Domain cannot halve its speed again."
      },
      "The Four Viceroys": {
        "text": "Mark four 30-foot squares with centers within 120 feet. At the start of its turn, an enrolled ally in one or more squares chooses one district it occupies. Its benefit lasts until the start of its next turn unless used earlier.\n\nNorth grants +2 AC. East increases speed by 10 feet. South grants advantage on the next saving throw. West adds 1d6 damage to the next attack and is spent even on a miss.\n\nAs a bonus action, redraw any or all squares. This grants no additional benefit before the ally’s next turn. Existing benefits last their stated duration. The layout ends when Focus ends."
      },
      "Requisition": {
        "text": "When an enrolled ally within 60 feet would take damage, roll 1d8 + your Intelligence modifier (minimum 0). Reduce the damage by that amount, to a minimum of 0, before applying resistance or temporary HP. This shares its once-per-round limit with Standing Requisition."
      },
      "The Granaries": {
        "text": "Choose up to PB enrolled allies. Roll 1d8 + INT once, minimum 1, and offer each that many temporary HP. At level 11, use 2d8 + INT. A recipient may keep better existing protection. These temporary HP do not stack with a packet or restore HP to a creature at 0 HP."
      },
      "The last ration": {
        "text": "Track one sealed packet for each paid use of Post the Watch. Once on your turn, without an action, send it to one willing enrolled ally you see on the route. Choose Forward for an immediate 10-foot step along the road without provoking, or Reserve for temporary HP equal to PB + Intelligence modifier, minimum 1, lasting until the road closes. A conscious recipient is required. You may hold it for another turn. You cannot divide the packet, accumulate packets or recover one by changing districts. With a waived price, posting a new route still replaces the previous packet."
      },
      "Post the Watch": {
        "text": "Choose a straight line up to 120 feet between two visible points within 120 feet. Enrolled allies within 10 feet of it ignore difficult terrain while moving along it and may travel 10 extra feet there once on their own turn. This adds distance only along the route. No new movement from leaving and re-entering. A new road closes the old one, including any unused packet. Walls, hazards and opportunity attacks still apply."
      },
      "The Rolls": {
        "text": "A willing creature signals consent for free on its turn. Enroll one consenting creature you can see within range as a bonus action. It may also give consent as you register it without waiting for its turn. Registration lasts until your next long rest unless withdrawn freely. Include yourself only if registered. Enrolled creatures within 60 feet gain +1 to saves. If registered, you count as an enrolled ally unless a feature requires a different member."
      }
    },
    "nzinga": {
      "THE PEACE THAT OUTLIVED HER": {
        "text": "One truce you broker lasts 24 hours, even if you fall unconscious or die. Breaking this truce triggers The Witnessed Word for 6d8 psychic damage, halved on a successful Wisdom saving throw against your technique save DC."
      },
      "The Congress": {
        "text": "For 10 minutes, you may use Propose Terms as a bonus action targeting up to twice your proficiency bonus in creatures. A signatory compelled to break the truce must first succeed on a Wisdom saving throw against your technique save DC."
      },
      "All Parties at the Table": {
        "text": "You can broker a truce between opposing enemy factions even if you belong to neither. All creatures still choose freely whether to sign."
      },
      "The 1656 Precedent": {
        "text": "Extend one active truce you brokered to 10 minutes. Signatories have advantage on saving throws while it lasts."
      },
      "Consideration": {
        "text": "On signing, each signatory can end one instance of being charmed or frightened, its choice. The temporary HP granted on signing increase to 2d6 + your Charisma modifier."
      },
      "The Witnessed Word": {
        "text": "When a signatory of your truce attacks or directly harms another signatory, the breaker takes 3d8 psychic damage (Wisdom saving throw against your technique save DC halves). This does not count as an attack and cannot be counterspelled."
      },
      "The Envoy's Composure": {
        "text": "You have advantage on saves against being charmed or frightened, and cannot be silenced by non-magical means while speaking Terms."
      },
      "Propose Terms": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Charisma modifier. Targets must hear and understand you. Magical translation qualifies. Each creature chooses freely. Declining costs nothing, requires no roll and causes no harm.\n\nPropose a 1-minute truce to up to PB creatures within 60 feet. Maintain concentration for the duration. A signatory gains 1d6 + your Charisma modifier temporary HP on signing and cannot attack or directly harm another signatory. Breaking the truce triggers the Witnessed Word (see L3). If the truce is broken before you learn the Witnessed Word, the breaker simply ceases to be a signatory.\n\nAt any site of negotiation, including Luanda, Matamba or the 1656 treaty grounds, your Terms reach 120 feet, the Witnessed Word costs 1 CE, and you have advantage on Charisma checks."
      },
      "THE CONGRESS OF MATAMBA": {
        "text": "Convene. Announce the Terms to every occupant. No signatory may attack or directly harm another signatory. Name a safe 5-foot gate at the boundary and one voluntary objective, either evacuate the wounded or exchange prisoners. If neither applies, use withdrawal through the gate. Mark three sessions. The gate is an explicit outward exit for a departing delegate, never an entrance.\n\nSign. Every creature that hears and understands can sign or decline freely, including you and your allies. Declining requires no roll and causes no harm or penalty. A signer regains 2d8 + your Charisma modifier HP once, minimum zero. Use Consideration if known. Attacks against signatories inside have disadvantage. Protection or contested space removes that attack penalty for the attacker. No signing by charm or silence.\n\nSession. At initiative count 20 after clashes, invite holdouts again and offer passage. Each conscious creature within 5 feet of the gate may leave voluntarily, taking one adjacent willing or helpless evacuee with them. A prisoner must consent to an exchange. An unwilling conscious passenger stays. Holdouts can leave on the same terms. The barrier blocks all other crossings normally.\n\nBreach. Warn a signer before a deliberate violation. Resolve The Table Polices Itself first if used. A stopped attack causes no breach. Otherwise resolve the act and The Witnessed Word once. Make its Wisdom saving throw against your Domain DC. Success avoids the Domain penalty until next turn. Failure deals 3d8 psychic. The breaker loses signature and cannot sign again this session. No duplicate penalty. Apply The Mercy Clause if used. Compelled conduct alone incurs no penalty.\n\nAdjourn. End when the chosen objective is complete, all opposing delegates have withdrawn or the third session closes. If all sides sign, offer one immediate passage from the gate to each, then adjourn. Also end if no one remains to negotiate. All Domain Terms end with it. A brief opening cannot secure consent or complete a session. No sure-hit.\n\nExample. The last opponent declines the treaty and guides a willing prisoner through the gate. They pay nothing, suffer no penalty and keep their independence."
      }
    },
    "kimpa-vita": {
      "THE SAINT'S POSSESSION": {
        "text": "In this enclosed Domain, the allied sure-hit releases all willing allies from every binding. Vow prices remain due as specified. Willing creatures cannot be charmed or compelled for the duration.\n\nThe enemy sure-hit gives each enemy the option to end one binding on its turn as a free action. Declining has no penalty. Nobody inside the Domain can be subjected to a new charm or compulsion."
      },
      "THE BURNING": {
        "text": "For 1 minute, The Opened Door costs no CE, its range becomes 60 feet, and your price-sharing (L3) may absorb the whole price."
      },
      "The Antonian Memory": {
        "text": "Call the names aloud. Up to PB willing creatures within 60 feet are each released from one binding (as The Opened Door), gain temporary HP equal to your Wisdom modifier + PB, and gain advantage on saves against charm and compulsion for 1 hour."
      },
      "Sanctuary of the Ruins": {
        "text": "Create a 30-foot aura. Willing creatures in the aura have advantage on saves against being charmed, frightened, or compelled. While the aura lasts, The Opened Door becomes a bonus action."
      },
      "The Names Begin": {
        "text": "Once per long rest, you may speak a name aloud as a bonus action. One willing creature within 60 feet gains advantage on saves against charm and compulsion for 1 hour."
      },
      "The Price Falls Where It Falls": {
        "text": "When a creature you released suffers the vow-price, you may take up to half of the damage yourself without a save. For non-damaging vow-prices, the GM splits the duration or penalty."
      },
      "The Opened Door": {
        "text": "Touch one willing creature. The target must declare its choice to be released. End one instance of being charmed or frightened, or one curse, geas or compulsion. If the binding is a vow, its price remains due from the party named by the vow, usually the freed creature. The GM adjudicates the price.\n\nAt any site of unbinding, including Evululu, the ruins of São Salvador and former trade ports, your range increases to 60 feet. The Price Falls Where It Falls costs 1 CE and you have advantage on Wisdom checks."
      },
      "The Witness": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Wisdom modifier. The target must willingly accept release. Ending a vow does not remove its stated price or change who pays it. For 1 minute, you perceive bindings (charms, compulsions, curses, geas and vow-marks) on any creature you can see within 60 feet, as well as the general shape of each binding's price."
      }
    },
    "al-hasan-ibn-sulayman": {
      "Husuni Kubwa: The Counting-House": {
        "text": "At initiative count 20, the sure-hit makes every hostile creature inside the Domain Assessed without a save. Each may instead take 3d10 force damage to refuse Assessment until the next initiative count 20. Hostile creatures must immediately pay 2 additional CE each time they activate a technique feature inside the Domain."
      },
      "Maximum: THE MARKET CLOSES": {
        "text": "Each Assessed creature within 60 feet must pay 2 CE immediately for each activation or the activation fails. The creature may decline to activate the feature."
      },
      "Margin Call": {
        "text": "Choose one Assessed creature within 60 feet. It makes a Charisma saving throw against your technique DC. On a failure, it takes 6d10 psychic damage and one sustained feature of your choice is suppressed until the end of its next turn. On a success, it takes half damage without suppression."
      },
      "The Audit": {
        "text": "Within 30 feet of you, each activation of a feature or spell automatically announces its full cost aloud and makes its user Assessed. An Assessed creature activating a feature or spell inside must succeed on a Charisma saving throw against your technique DC or immediately pay 2 additional CE."
      },
      "The Mint's Hand": {
        "text": "The Kilwa Mint has 19 coins in your strongbox and 11 in circulation. Present one coin against a named Heaven-witnessed debt within 60 feet. Either party may refuse before you present the coin. After presentation, neither can refuse.\n\nA coin covers approximately $100,000 of debt. If it covers the full amount, the debt ends and Heaven witnesses the payment. If the debt exceeds the coin’s value, you learn the exact remainder. Spent coins return to circulation."
      },
      "Upkeep Called Due": {
        "text": "Choose one Assessed creature within 60 feet. For each feature or spell it sustains, it must immediately pay the upkeep in CE or let the effect end. It chooses which effects to maintain."
      },
      "The Grain-Weight": {
        "text": "Creatures cannot lie to you about prices, costs or value. You have advantage on Insight checks against Deception concerning value or terms. Magical concealment of prices fails against you. Your vow prevents you from stating a false price."
      },
      "Quote the Price": {
        "text": "Your technique DC is 8 + your proficiency bonus + the relevant CE ability modifier. Use Intelligence for appraisal (Quote the Price and Upkeep Called Due) and Charisma for declaration (The Audit, Margin Call and your Maximum).\n\nWhen a creature you see within 60 feet activates a feature or casts a spell, state its true cost aloud in Swahili. You and allies within 60 feet learn its CE cost, upkeep and hidden effects.\n\nThe user becomes Assessed for 1 minute without a save. You and your allies learn these details for every feature it uses during that time. Only a Domain can conceal the costs. Use Quote the Price again to extend the duration."
      }
    },
    "kiviuq": {
      "The Story Goes On": {
        "text": "When you would drop to 0 HP, drop to 1 HP instead. Immediately teleport up to 60 feet to a visible unoccupied space and become invisible until the end of your next turn. If no legal space exists, stay where you are with 1 HP and invisibility. Attacking does not end this invisibility. Hostile creatures that saw you fall must succeed on a Wisdom saving throw or become frightened of you for 1 minute. Each repeats the save at the end of its turns, ending the effect on a success."
      },
      "Maximum · Everywhere in the Telling": {
        "text": "At the start of each of your turns, you may teleport up to 30 feet to a visible empty space for free. Attacks against you have disadvantage. Once per round, when you hit with a weapon attack, you can add 3d8 force damage. Decide before rolling damage. Activating this feature does not trigger a teleport unless your turn starts. You cannot maintain Focus on both this feature and your Domain."
      },
      "The Unmappable": {
        "text": "Ignore difficult terrain. Opportunity attacks against you have disadvantage. Perception checks to notice you have disadvantage, including the usual −5 to passive Perception. You still need a way to hide. This feature does not grant invisibility."
      },
      "Where the Story Needs Him": {
        "text": "Name a real place within 1 mile on your plane described in a story, report or direct account. Arrive at a safe open approach within 30 feet of that place, chosen by the GM. Spend an earlier detail to choose an exact plausible unseen arrival there. The destination itself must be within 1 mile. Arriving outside a sealed location does not grant entry. A false account, no valid space or an out-of-range location reveals no direction and costs the use. This option grants no attack.\n\nIn combat you can instead teleport up to 60 feet to a visible open space and make one weapon attack with advantage as part of that action. A detail permits an unseen landing on this route. Check actual reach, sight and cover from the destination. No second Attack action."
      },
      "Wrong Footing": {
        "text": "When you see an attack targeting you, impose disadvantage before the attack roll. If it misses, move up to 10 feet without provoking opportunity attacks. This is movement, subject to your ability to move. It cannot cross a wall."
      },
      "The Story Provides": {
        "text": "Teleport up to 30 feet to a visible empty space where you fit. Gain advantage on your next attack roll before the end of your turn. By spending one established detail you may choose an unseen open space within 15 feet instead, reached by the recorded approach. The ordinary jump requires no clue. Blocked approaches allow the ordinary visible choice within the same activation."
      },
      "A detail from the telling": {
        "text": "When you notice or are credibly told a concrete detail, write down its source, subject and a plausible way in. Hold up to PB unspent details, replacing one as needed. To use it later it must have been established before this turn. For a scene-opening arrival it must predate the scene. The GM checks that the passage still exists and the earlier testimony would plausibly support it. A name, an assumption or a newly invented entrance is insufficient. Consume a detail for one successful unseen arrival. Rewording an observation cannot restore it."
      },
      "Not Where You Look": {
        "text": "Nonmagical attempts to follow your trail fail. Divination locating you or observing you remotely returns a story about the observer with no information about you. This never conceals you from a present observer, removes a grapple by itself or defeats an unrelated area effect. A known last position and objects you leave behind remain evidence."
      }
    },
    "roald-amundsen": {
      "Maximum: THE POLE IS A PLACE YOU WALK TO": {
        "text": "You and up to 8 willing creatures travel at double speed. Ignore difficult terrain and environmental damage from cold and weather. For the duration, pursuers cannot close the distance, intercept or ambush the group. This movement is not teleportation."
      },
      "No One Left on the Ice": {
        "text": "Once per round when a willing creature you can see within 60 feet drops to 0 HP, move it up to 30 feet to an unoccupied space you choose and stabilize it. This movement does not provoke opportunity attacks."
      },
      "First Passage": {
        "text": "Open a corridor 10 feet wide and 60 feet long through walls, triggered spaces, whiteouts or magical wards and barriers of 5th level or lower. For 1 minute, creatures walking through the corridor are unaffected by the barrier. The corridor stops at Domain barriers and effects of 6th level or higher."
      },
      "Depot": {
        "text": "Cache supplies to create a depot. Up to 6 creatures taking a short rest at the depot recover an extra 1d8 hit points and may remove one level of exhaustion. The depot persists 7 days."
      },
      "The Way Through": {
        "text": "For the duration, your traveling party (up to 12 willing creatures following your marks) ignores all difficult terrain, cannot be ambushed (enemies cannot gain surprise against the party while it moves), and leaves no usable trail. Survival checks to track the party automatically fail."
      },
      "Trail-Marked Passage": {
        "text": "While traveling in single file along your trail-marks, you and willing followers ignore natural difficult terrain and cannot be surprised by ambush. Magical terrain is unaffected. This protection does not apply to the opening round of a combat already in progress."
      },
      "Read the Ice": {
        "text": "As you move, leave trail-marks such as cairns, cuts or knots without spending an action. They last 24 hours. Willing creatures following within 10 feet of your path count as traveling with you for your features.\n\nAs an action, spend 1 CE to read terrain and weather within 1 mile. Learn all natural and placed hazards, including ambush sites, the safest route, yesterday’s weather and the likely weather tomorrow. You cannot get lost for 1 hour after the reading."
      },
      "The Northwest Passage": {
        "text": "Open the route. Disclose the expedition. Name a willing traveler inside, possibly yourself. Place a departure cairn under them and a destination on open ground 30 to 50 feet away inside. Mark a reachable midpoint at least 10 feet from each. Trace an ordinary passable trail connecting them. If necessary use a shorter path with three distinct spaces. The traveler starts with an empty log.\n\nFollow. Once on each ally’s turn they may travel up to their speed along your trail for free, passing through hostile spaces without provoking or ending there. Hostiles treat the ground as difficult terrain. Protection or contested space removes the local movement tax. Ordinary trail movement and the benefit for following your own marks remain.\n\nLog the crossing. On their turn the traveler may use their object interaction within 5 feet of the next cairn to log it. Log the midpoint before the destination. One entry per turn. Teleporting, being carried or being pushed to a cairn does not count as following the trail. The traveler must personally follow the trail to it.\n\nTurn a sign. Once per round, an opponent adjacent to an unlogged cairn may use an action to move it up to 10 feet to reachable ground inside. Maintain the original order, a clear trail and at least 5 feet between signs. As a reaction the traveler may make a Wisdom (Survival) check against the mover’s Dexterity (Sleight of Hand). A tie or higher keeps the sign in place.\n\nFinish. Logging the destination lets each willing ally inside immediately follow the trail up to half speed without provoking, then the Domain ends. If the traveler leaves, falls or has not finished by the end of their third turn, close the route without that last move. Apply The Passage Remembers if known. No attack or sure-hit. A brief opening permits movement along the current trail but cannot complete the journey.\n\nExample. The traveler reaches the midpoint on turn one. An opponent moves the final cairn 10 feet toward a guard. The traveler can contest the change now or save their reaction and follow the longer path."
      }
    },
    "egil-skallagrimsson": {
      "The Field of Runes": {
        "text": "The sure-hit automatically carves every oath spoken in the Domain without a saving throw. A creature may take 3d10 force damage to withhold its words that turn. At initiative count 20, hostile oathbreakers take 2d10 psychic damage. Only disclosed terms apply."
      },
      "Maximum: WORD-DEATH": {
        "text": "Name a proven oathbreaker. A false accusation prevents the curse and disables your technique for 24 hours. The oathbreaker makes a Charisma saving throw against your technique DC. On a failure, it takes 8d10 psychic damage and suffers a 24-hour curse as in Bestow Curse, without concentration. The oathbreaker chooses the curse effect. On a success, it takes half damage without the curse."
      },
      "The Ransom Paid": {
        "text": "Recite a complete drapa with only truthful stanzas. Up to 6 willing creatures within 60 feet gain temporary HP equal to Intelligence modifier + proficiency bonus and advantage on saves against being charmed or frightened for 1 minute."
      },
      "Nithing Pole": {
        "text": "Raise a nithing pole (AC 12, 30 HP) naming a crime and the creature that committed it. A false accusation prevents the pole from appearing. Wherever the named creature is, it dreams of the pole and knows it is named. It has disadvantage on saves against your Curse-Runes until the pole falls."
      },
      "Curse-Rune": {
        "text": "Name a creature within 30 feet and the Carved oath it broke. A false accusation fails without spending CE. Otherwise, the target makes a Charisma saving throw against your technique DC. On a failure, it takes 4d8 psychic damage and has disadvantage on saving throws against your features for 1 minute. On a success, it takes half damage without disadvantage."
      },
      "Head-Ransom Verse": {
        "text": "Compose a truthful verse about one creature within 60 feet. Your vow requires the verse to be true. The creature must succeed on a Wisdom saving throw against your technique DC or have disadvantage on attacks against you for 1 minute. As a free action, it can take 3d8 psychic damage to end the effect early."
      },
      "Skald's Measure": {
        "text": "Attempts to carve a false statement fail and reveal the falsehood to you. You have advantage on Insight checks against spoken lies you would record. Magic cannot conceal spoken terms from you or force you to carve a lie."
      },
      "Carve the Oath": {
        "text": "Your technique DC is 8 + your proficiency bonus + your Intelligence modifier. When a creature within 30 feet speaks an oath aloud, including a battle cry, you can carve it on a surface, on an object or in the air. You cannot carve a false statement.\n\nThe oath becomes Carved without a save for 24 hours, or permanently on stone or steel. You can maintain five Carved oaths. A sixth ends the oldest.\n\nAny creature can read the terms with a successful DC 10 Intelligence check. Only a Domain can magically alter or obscure them. Deception checks disputing the terms have disadvantage. Enforcement rolls gain +2."
      }
    },
    "milarepa": {
      "Nothing to Trade": {
        "text": "Any magical or social effect that offers a benefit for a price fails against you outright unless you willingly accept it. If you refuse such an offer, the offerer takes 2d10 psychic damage. Additionally, Song of the Question may now target two creatures."
      },
      "The Cave Seals": {
        "text": "A 20-foot-radius sphere centered on a point you can see within 90 feet becomes a sealed cave. Hostile creatures inside cannot gain temporary HP and cannot be targeted by new beneficial magical effects. Willing creatures inside can take the Hide action as a bonus action."
      },
      "The Laugh Delays": {
        "text": "When a creature you can see within 60 feet would gain temporary HP, you can delay the gain until the start of that creature's next turn."
      },
      "The Tower Falls": {
        "text": "Choose a point you can see within 90 feet. Each creature with temporary HP in a 30-foot-radius sphere centered there makes a Constitution saving throw against your technique DC. On a failure, it loses all its temporary HP and takes psychic damage equal to half the amount lost (rounded down). On a success, it keeps its temporary HP."
      },
      "Song of the Question": {
        "text": "One creature within 60 feet that can hear you must succeed on a Wisdom saving throw against your technique DC. On a failure, one beneficial magical effect of your choice on the target ends."
      },
      "Empty Hands": {
        "text": "Your unarmed strikes deal 1d8 + Wisdom modifier bludgeoning damage. While you hold nothing in your hands, have no temporary HP, and are not concentrating on a spell or effect, your technique save DC increases by 1, and you have advantage on saving throws against being charmed or frightened."
      },
      "The Hundred Thousand Songs: Drakar Taso": {
        "text": "The song unravels. At initiative count 20 after clashes every hostile inside loses all temporary HP and ends one beneficial magical effect of its own choice affecting it. No attack or initial save. If it has only temporary HP or only a beneficial magical effect, it loses whichever it has. Ordinary gear, permanent traits, attunement and the Domain itself are never options.\n\nAlternative damage. Before the event resolves a hostile may instead take 4d10 psychic plus Domain dice. The song leaves its benefits intact for this count. Damage still consumes temporary HP under ordinary damage rules. One choice per creature. No payment if there is nothing to lose.\n\nDefense. A protected target makes a Wisdom saving throw against your Domain DC first. Success avoids the whole choice. On a failure, it may still choose to take the psychic damage. Inside the cave the Empty Hands DC bonus is +2 while otherwise eligible. Holding this Domain alone does not break that vow. Suppression blocks the song locally.\n\nExample. An enemy has flight and a ward. They can surrender one spell and their temporary HP or take psychic damage to keep both spells. You cannot choose which spell ends for them."
      },
      "The Last Laugh": {
        "text": "Once per long rest, when you would be reduced to 0 HP, drop to 1 HP instead. Each hostile creature within 60 feet that can hear you makes a Wisdom saving throw against your technique save DC. On a failure, it loses all temporary HP and you end one beneficial magical effect of your choice on it. A success prevents both losses. Your body cannot be animated, bound or raised as undead by any means."
      }
    },
    "gesar-of-ling": {
      "The Epic Does Not End": {
        "text": "Once per long rest when you would drop to 0 HP, remain at 1 HP instead.\n\nSeparately, a willing conscious ally within 120 feet who can sing and be heard may spend its reaction at its turn start to maintain a verse until its next turn starts. While any verse runs you cannot be reduced below 1 HP. At expiration a singer may renew immediately if eligible. A verse cannot apply retroactively. While protected, you cannot spend the once-per-long-rest benefit. A verse ends immediately on silence, incapacitation, leaving range or voluntarily stopping. You cannot sing for yourself. The spectral warriors have no reactions. This protection does not prevent death that occurs without reducing HP."
      },
      "Ling Assembled · The Epic Sung Aloud": {
        "text": "Exposed hostiles count as Named with the full benefits, one d4 per hit total. Ordinary witness disputes cannot suspend it.\n\nAt initiative count 20, each exposed hostile makes a Charisma saving throw. On a failure, reveal its current HP to everyone. It cannot hide or become invisible until the next count. Existing concealment is suppressed during the interval. Full cover remains. A brief expansion gives one such event.\n\nCommanding both spectral warriors is free once on your turn while the Domain stands, including during a contested overlap. The warriors gain no extra turns."
      },
      "Maximum · The King’s Great Bound": {
        "text": "Move along a clear route to a legal unoccupied space in melee reach of a creature within 60 feet, without provoking opportunity attacks. Make one melee weapon attack with advantage. On a hit, deal an additional 10d10 force damage. If the target is Named, it must also succeed on a Constitution saving throw or fall prone and become stunned until the end of its next turn. No save or extra damage on a miss. Spend the action and use either way."
      },
      "The Straw King": {
        "text": "When an attack hits you, before damage, turn that attack into a miss. This works against critical hits. It does not affect attacks against someone else, saves or automatic Domain effects."
      },
      "Deed Numbered": {
        "text": "When you drop a genuine opponent to 0 HP, gain Strength modifier + PB temporary HP, minimum 1. Willing creatures within 30 feet gain +1 to saves until the start of your next turn. Identical bonuses and temporary HP never stack. Creating trivial opponents to defeat does not qualify."
      },
      "The Thirty Ride": {
        "text": "Place two spectral warriors in open adjacent spaces. You may have only one pair at a time. Each has AC 15, HP 20, speed 40 feet, 5-foot reach, your basic ability modifiers for saves and no reactions. They act immediately after you.\n\nAs a bonus action, command both warriors. Each moves and makes one melee attack using your proficiency bonus + your Strength modifier to hit. On a hit, it deals 1d8 + your Strength modifier slashing damage. Without a command, they may move and Dodge. They benefit from Naming but cannot summon, trigger Black Flash or use your class features. Each vanishes at 0 HP."
      },
      "The Naming": {
        "text": "Speak a title aloud for a visible creature before at least one other conscious listener capable of understanding the claim. Name one witnessed deed, which may be as simple as a real blow struck in this fight. The listener can be an enemy other than the target. For 1 minute you and your allies learn the target’s damage resistances, immunities and vulnerabilities. When you or an ally hits it with an attack, the hit deals 1d4 extra force damage. The target can be Named only once at a time. A new Naming replaces the old one on that target. Multiple creatures can be Named separately.\n\nImmediately or upon new evidence one witness may freely challenge the title once per Naming by citing a specific contradictory deed. Mere denial is insufficient. The GM rules on relevance. A valid challenge suspends the extra d4 only. Before the minute ends spend a bonus action in earshot of a witness to replace the title with a narrower, supported account. This costs no extra CE, reveals no additional information and does not extend the duration. The corrected title cannot be challenged again. The mark alone never changes creature type or loyalty."
      }
    },
    "k-inich-janaab-pakal": {
      "The Descent": {
        "text": "You have resistance to all damage, can move through creatures and objects, and difficult terrain costs you no extra movement. Once during the minute, as a bonus action, choose one creature within 60 feet. It must succeed on an Intelligence saving throw against your technique DC or become restrained until the end of its next turn. On a failure, also pull it 30 feet toward the nearest Witness if one is present."
      },
      "The Witnesses Speak": {
        "text": "Every hostile creature within 60 feet must make a Wisdom saving throw against your technique DC. On a failure, it is frightened of the Witnesses for 1 minute. It may repeat the saving throw at the end of each of its turns, ending the effect on a success. While frightened this way, it has disadvantage on attack rolls."
      },
      "Nine Steps Down": {
        "text": "Choose a point you can see within 90 feet. For 1 minute while you concentrate, a 30-foot-radius sphere centered there is difficult terrain for hostile creatures. A hostile creature that falls prone inside becomes restrained. It can use an action to attempt a Strength saving throw against your technique DC, ending the restraint on a success.\n\nActivating this feature ends The Road Beneath. Creatures reduced to 0 HP inside the sphere still create Witnesses under its rules."
      },
      "The Weight of the Count": {
        "text": "Each hostile creature within 60 feet that has reduced another creature to 0 hit points within the last minute must make an Intelligence saving throw against your technique DC. On a failure, it takes 2d8 psychic damage per Witness you maintain (maximum 10d8). On a success, it takes half damage."
      },
      "The Slain Are Present": {
        "text": "While at least one Witness stands within 60 feet of you, your allies have advantage on Insight and Perception checks, and hostile creatures within 60 feet have disadvantage on Deception checks."
      },
      "Testimony": {
        "text": "Question one Witness within 60 feet. Learn who dealt the killing blow, how much damage was dealt, and the slain creature's final intent, in one sentence."
      },
      "The Road Beneath": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Intelligence modifier. Choose a point you can see within 90 feet. Whenever a creature drops to 0 HP in the 30-foot-radius sphere centered there, it creates a Witness.\n\nA Witness is an intangible shade that occupies its space and observes. It cannot act, attack or be harmed. Witnesses last 1 hour. You can maintain up to your proficiency bonus in Witnesses. Creating another beyond this limit ends the oldest."
      },
      "The Inscription Beneath: Xibalba Road": {
        "text": "Witnesses. Return those you raised this battle up to your normal limit. A creature reduced to 0 HP inside can raise a Witness through The Road Beneath. Apply the usual cap and replacement order. A Witness never attacks, acts or pays for another recital.\n\nThe dead recount. At initiative count 20 after clashes every hostile inside takes 4d8 psychic plus Domain dice without an attack or initial save. This is one recital per creature, regardless of the number of Witnesses. This damage applies even if you have no Witnesses.\n\nConfession. Before damage a creature can say one true thing it did in this battle without an action. A truthful confession avoids this recital. It does not need to reveal a secret or personal history. Silence and false statements take the printed damage. Disclose The Road Keeps Its Confessors before anyone decides if you have that feat.\n\nDefense. A protected hostile may first make an Intelligence saving throw against your Domain DC to ignore the recital. On failure it still has the choice to speak. A suppressed overlap demands no confession. An accepted statement protects only against the current count.\n\nExample. “I opened the gate” suffices if true. The speaker takes no damage. A protected enemy who saves need say nothing and leaves no trail for the feat."
      }
    },
    "la-malinche": {
      "Where Every Word Is Weighed": {
        "text": "The sure-hit makes everyone inside understand the intended meaning of each spoken statement. Deception checks automatically fail. Creatures can remain silent.\n\nHostile creatures casting spells with verbal components inside must state each spell’s true effect aloud as they cast it. Allies have advantage on saving throws against all spells cast inside the Domain."
      },
      "The First Word and the Last": {
        "text": "No creature within 120 feet can speak falsely about a vow, bargain, or binding. Attempts come out as the true terms. As a bonus action on your turns, you may translate one ongoing enchantment or charm on a willing creature within 60 feet into plain language. The affected creature makes a Charisma saving throw with advantage. On a success, the effect ends.\n\nIf you have The Question Under Heaven, you may use an action to ask one creature within 120 feet one question about a vow, bargain or binding. It makes a Charisma saving throw against your technique DC. On a failure, it must answer truthfully. On a success, it may stay silent. Any answer must still be truthful."
      },
      "Heaven's Reading": {
        "text": "State the terms of one active binding vow, geas, or magical agreement affecting a creature within 60 feet. All creatures within 60 feet learn its exact terms, price, and conditions."
      },
      "The Common Text": {
        "text": "Choose up to PB willing creatures within 60 feet. They can communicate silently, including complex plans, as a free action. When a member uses Help, add 1d4 to the roll it assists. If a member fails a saving throw against being charmed or frightened, another member can use its reaction to grant a reroll."
      },
      "The Gap Is Audible": {
        "text": "You always know when a spoken statement's literal words diverge from its intended meaning. Deception checks against you have disadvantage, as do Deception checks against your allies within 30 feet. You cannot read thoughts."
      },
      "Terms, Stated": {
        "text": "One willing creature within 60 feet that is charmed, frightened, or under a magically binding agreement immediately repeats the saving throw against the effect with advantage as you state its true terms aloud."
      },
      "I Render It Plain": {
        "text": "When a creature within 60 feet casts a spell or activates a named technique feature that would force a saving throw or attack roll against your allies, you translate the effect aloud. Your allies have advantage on saving throws against it, or +2 AC against its attack rolls, until the end of the current turn. You must perceive the working."
      },
      "The Tongue": {
        "text": "You translate spoken statements and oaths, including their intended meaning. This does not let you read thoughts. You speak and understand all languages. Willing creatures within 30 feet of you understand each other regardless of language."
      }
    },
    "ajuricaba": {
      "HE NEVER SURRENDERED": {
        "text": "Once per long rest, when you would be reduced to 0 HP, you are reduced to 1 HP instead, and every willing creature in the Confederation gains temporary HP equal to your Constitution modifier + proficiency bonus. You are immune to any effect that would compel you to surrender, ask quarter, or lay down arms. Frightened and charmed effects that carry such commands fail against you automatically."
      },
      "THE CONFEDERATION ASSEMBLED": {
        "text": "Hostile creatures cannot force willing creatures to leave the Domain. Members may always decline a share. Resolve damage only once using one of the following rules.\n\nFor the automatic sure-hit, when an attack damages a Confederation member inside, divide half the damage (rounded down) among other willing members inside. Each can take at most one third of that smaller pool, rounded down. The original target takes all unassigned damage, including the original remainder. Redistribution never reduces the total.\n\nOnce per round, No One Bleeds Alone costs 0 CE. It still requires your reaction and limits each volunteer to one third of the original damage. Take the Blow costs 1 CE.\n\nYour Maximum follows its own equal-pooling rules. Taking another member’s share voluntarily as allowed by the Maximum is part of the same distribution."
      },
      "Maximum: THE MEETING OF THE WATERS": {
        "text": "For 1 minute, all damage dealt to willing creatures within 120 feet is pooled and split evenly among all willing creatures in the aura (minimum 1 per creature; if the pooled total is less than the number of willing creatures, divide it one point at a time among them until exhausted). You may take any creature’s share, in addition to your own. Once per creature per Maximum, pooled damage cannot reduce a creature below 1 HP."
      },
      "The River Takes the Blow": {
        "text": "When a member takes damage, you can take any portion of it without using a reaction. This replaces any other split and ignores the volunteer cap. The Line Remembers still restores HP only once per round."
      },
      "Confederation Wall": {
        "text": "Extend the aura to 120 feet. Each ordinary volunteer may take at most one third of the original damage, rounded down. Once per round when a member takes attack damage, the attacker can also take force damage equal to your Constitution modifier + your proficiency bonus. This costs no action. A transferred share is never a new attack."
      },
      "The Line Remembers": {
        "text": "Once per round when you take damage assigned through No One Bleeds Alone or Take the Blow, regain HP equal to your Constitution modifier at the start of your next turn."
      },
      "Take the Blow": {
        "text": "Take the entire hit for a willing member instead of dividing it. This bypasses the individual cap. When either route assigns you positive damage, The Line Remembers restores HP equal to your Constitution modifier at the start of your next turn, once per round."
      },
      "Chain-Breaker": {
        "text": "Make a melee spell attack against a creature within 30 feet. On a hit, it takes 2d8 + your Constitution modifier force damage and its speed becomes 0 until the start of your next turn."
      }
    },
    "cobra-norato": {
      "No Chain Holds Water": {
        "text": "You are immune to being charmed. When a technique or magical effect would bind, restrain, paralyze or dominate you, spend 5 CE without an action to end that effect on you. Leave a skin and teleport up to 60 feet to unoccupied visible water or the nearest legal body within 60 feet. If no legal water is available, end the effect without teleporting. No crossing a sealed barrier, escaping a genuine sworn vow or reversing its cost."
      },
      "The River Remembers": {
        "text": "The ground counts as water for your features. At initiative count 20, each exposed hostile creature is pulled up to 15 feet toward the center without a save, even if adjacent. Stop at the center. To avoid the pull, a creature can instead drop prone or remain prone for this event if able. It can stand normally afterward.\n\nOne shade then makes a single free attack using The Drowned Rise. Treat the Domain as water. A brief expansion resolves one such event. Suppression cancels the compulsory pull and automatic shade in that overlap. Actual ground water and ordinary paid actions remain."
      },
      "Maximum · The Cobra Grande": {
        "text": "For 1 minute become Huge where you fit. You gain a swim speed of 60 feet, retain your land speed, have advantage on Strength saving throws and are immune to restraint.\n\nAs your Attack action, you can Bite. Make one melee technique attack with 15-foot reach using PB + your Dexterity modifier. On a hit, deal 6d10 + your Dexterity modifier piercing damage and grapple an eligible target up to one size larger than you. As an action, it can escape with an Athletics or Acrobatics check against your technique DC. Release freely. One bite hold at a time. At each of the held creature’s turn starts it takes 4d10 bludgeoning. No stacking bites. Distance beyond reach, form loss or incapacitation releases it. A dry battlefield still permits this bite."
      },
      "The Flood Comes Up": {
        "text": "Flood a 60-foot radius centered on a point within 90 feet. The surface is difficult terrain and counts as water for every feature here. Hostiles in the area when it appears make a Strength saving throw or are swept 20 feet in a direction you choose for each and knocked prone. The sweep occurs only when the flood appears. The effect does not cause automatic drowning. You can swim in the flood and maintain only one flood at a time. A crossing made exclusively of this flood ends with it."
      },
      "Own the Crossing": {
        "text": "Mark one visible continuous water passage up to 200 feet long. Declare the boundary, permission and toll before crossing. One active claim.\n\nOn the first voluntary hostile attempt per turn, a creature without leave may turn back, pay 2d8 force with no save and cross freely for that passage, or make a Dexterity saving throw to cross. Resolve before movement beyond the line. Failure stops it in the water and restrains it.\n\nA restrained creature takes 3d8 bludgeoning damage at the start of each of its turns. It repeats the Dexterity save at each turn’s end, escaping to its original side on a success. An ally can pull it clear with an action and a successful Athletics check against your DC. Removing the water or ending the claim releases it. A bridge or flight wholly above the marked water avoids the toll."
      },
      "The Drowned Rise": {
        "text": "Raise up to three shades in qualifying water within 60 feet. Each immediately makes one melee attack at PB + DEX, reach 5 feet, against a creature in that water. Each hit deals 2d6 necrotic damage. Multiple shades can attack the same target. They then disappear without taking turns, receiving commands, using reactions or taking additional actions."
      },
      "The River Decides": {
        "text": "When a hostile creature you can see moves voluntarily into or within 20 feet of a bank you can see within 60 feet, force it to make a Strength saving throw. Failure pulls it up to 15 feet toward or into the water and knocks it prone at the endpoint, even if short of the edge. On success it is immune to this reaction for 1 minute. No reaction chains from forced movement. Flying creatures must still be within range."
      },
      "A river in a gourd": {
        "text": "Prepare up to PB sealed vessels each holding at least a pint of clean or natural water during a rest with that supply. Spend an action beside a real body of water to refill and seal one. On dry land empty one prepared vessel as part of the attack, even on a miss. This attack has 10-foot reach. On a hit, deal 2d8 + your Dexterity modifier bludgeoning damage. The target must succeed on a Strength saving throw or be pulled 5 feet toward you. Spilled water cannot refill a vessel or enable protection, shades, crossings or off-turn reactions."
      },
      "Coil and Strike": {
        "text": "While in water or within 5 feet of its edge, make one melee technique attack with 15-foot reach. Add your proficiency bonus and Dexterity modifier to the attack roll. On a hit, deal 3d8 + your Dexterity modifier bludgeoning damage. The target must succeed on a Strength saving throw or be pulled up to 10 feet along a clear path toward the water, stopping when it reaches the water. If already in water, pull it toward a point in that water within the same limit. This movement cannot cross a solid wall."
      },
      "Encantado and the Deep Place": {
        "text": "You have a swim speed of 40 feet, can breathe underwater and cannot be surprised while in water. A creature outside water has disadvantage on attacks against you while you are in it. A body of water must contain a continuous 5-foot square of standing or flowing water at least 1 foot deep. A creature occupying such water counts as in it. Rain, skin moisture and a poured flask never qualify. Your Flood and Domain explicitly override depth. Standing near a bank alone grants no protection."
      }
    },
    "hotu-matu-a": {
      "The First Ariki": {
        "text": "Stop all hostile vessels within 1 mile for 10 minutes, no save. Each pilot may instead immediately turn about and travel away under normal power, abandoning its course. While choosing that exit each voluntary move must increase distance from you. Turning back into the original route restores the stop for the remainder. No effect on individual swimmers, crew on foot or aircraft away from the water."
      },
      "The Fleet at Anchor": {
        "text": "Exposed hostiles have half speed and cannot Dash. You know the current heading, speed and stated course of vessels inside, never private intentions. Willing protected allies inside can move at full ordinary speed despite magical or mundane movement restrictions, including a speed-zero grapple. Moving out of an actual grappler’s reach ends the hold normally. This grants no extra movement, passage through walls or actions while unconscious. A hazard still deals damage. Suppression ends the local privilege. A brief expansion changes only movement actually occurring within its window."
      },
      "Maximum · The Shore Holds": {
        "text": "For 1 minute, each hostile creature or vessel starting its turn within 300 feet must succeed on a Wisdom saving throw or have speed 0 for that turn. You can declare exceptions aloud for free on your turn. This does not prevent attacks. The Fleet Is Moored, The Anchorage and The Shore Holds can each force a save if separately activated. Speed 0 supersedes other reductions."
      },
      "The Anchorage": {
        "text": "Choose a point within 150 feet. Each hostile creature or vessel entering a 120-foot radius around that point or starting its turn there must succeed on a Wisdom saving throw or have speed 0 until the start of its next turn. Test once per subject per turn. Stop at the first legal entering position. This works on land without creating water, a breathing hazard or a water source for other techniques."
      },
      "The Moai Witness": {
        "text": "Add 2 to your mooring save DC. Hostiles, including enemy pilots, save at disadvantage against the Word, Fleet, Anchorage and Shore. These effects do not stack. While linked to the ahu, you can perceive arrivals and departures within 10 miles of it through the Moai’s Eyes. This sight does not itself change a feature’s point of origin. The save benefits operate without the site."
      },
      "Star-Path": {
        "text": "When a willing creature within 120 feet would be moved against its will, negate that movement. Damage and other effects still apply.\n\nAlternatively, when a willing ally within 120 feet starts the course toward your bearing, spend this same reaction to guide a crossing. It may immediately move up to 15 feet in a straight line toward that point, even across a gap or water surface, landing in a visible empty space with footing. No opportunity attacks on this guided step, no passage through a barrier. Both options share the same once-per-round use."
      },
      "The Fleet Is Moored": {
        "text": "A 60-foot aura around you halves hostile creatures’ speeds and prevents them from taking the Dash action while inside. A hostile makes a Wisdom saving throw at its turn start inside. Success ignores both rules for that turn. If the creature first enters on its turn and has not already attempted this save, it makes the same save on entry. Leave to end the restrictions. Re-entry never repeats a failed test. Two halving effects from this technique never stack."
      },
      "A fixed star": {
        "text": "After your Word stops a vessel or while you see a voluntarily anchored vessel within 120 feet, choose its current position as your bearing for 1 minute. On land instead use an object interaction to plant a visible stone at your feet for that duration. Moving the anchor, replacing it or losing its physical presence ends the bearing. The anchor never moves to follow the traveler.\n\nOnce each round at the start of a willing ally’s turn, if it sees the bearing within 120 feet, it can name a straight course toward it. The ally ignores nonmagical difficult terrain for the first 10 feet of that course. It still spends movement and must navigate traps, gaps and walls."
      },
      "Swell-Reading": {
        "text": "You know the direction of moving vessels and Huge or larger creatures moving in water within 1 mile. You do not learn identity or distance. You have advantage on checks to navigate, predict or intercept movement at sea. Knowing a bearing is not seeing the target."
      },
      "The Ariki’s Word": {
        "text": "Speak to one visible creature or vessel. An uninvited target makes a Wisdom saving throw or has speed 0 until the end of your next turn. You must be able to speak. An invited creature traveling willingly under your protection is always exempt. Consent to protection requires both parties. A willing ally may voluntarily stop a vessel to provide a bearing, with no forced speed loss.\n\nUse one Wisdom saving throw for a vessel, made by its acting pilot using the pilot’s own bonus. An autonomous vessel uses its own. An unattended one has +0. Speed 0 stops its own travel, including magical propulsion. The crew may move on deck and external currents can still carry the craft. The Word does not prevent teleportation or forced movement and cannot undo completed movement."
      }
    },
    "maquinna": {
      "THE HOUSE OF GIFTS": {
        "text": "When a willing creature inside the Domain takes damage, the allied sure-hit transfers half of it to you, rounded down. Take the transferred damage in full. You may immediately heal another willing creature inside for 1 HP per point taken, without an action. Mark each converted point once. This healing cannot exceed the damage you actually took that round or reduce that damage. You cannot receive full value for both transfer and conversion.\n\nWhen a hostile creature damages a willing creature inside, the enemy sure-hit deals psychic damage to the attacker equal to half the original damage before redirection, rounded down. This damage cannot trigger further retaliation. On its turn, the hostile creature can instead refrain from hostile actions against the Domain’s guests for 1 round to avoid this penalty during that round."
      },
      "THE BOSTON'S CARGO": {
        "text": "Name each healing gift aloud. Each willing creature within 120 feet regains 6d8 + your Charisma modifier HP. Take 2d8 force damage per creature healed. Then gain Standing equal to the number of creatures healed."
      },
      "The Great Giveaway": {
        "text": "For each new wound to a willing creature within 60 feet, take any positive portion without using your reaction. Earn 1 Standing for each full 10 points taken in this transfer, rounded down. This replaces the normal gain. Count each transfer separately. You can still use I Give This Wound at its normal reaction and CE cost for another eligible hit."
      },
      "The Giver's Eye": {
        "text": "You always know the current and maximum HP of willing creatures within 60 feet."
      },
      "Standing": {
        "text": "You can hold Standing up to your proficiency bonus. Gain it once per original event at the rate specified by the feature, or 1 if no amount is specified. A wound cannot earn separate awards for taking it and redistributing it. Spend Standing on a technique damage or healing roll for +1 per point. Add once to a shared total before dividing it. Temporary HP are not a healing roll."
      }
    },
    "dzunuk-wa": {
      "HU-HU-HU — THE BASKET OF THE WILD WOMAN": {
        "text": "In this enclosed Domain, at initiative count 20, the sure-hit deals 3d10 bludgeoning damage to each hostile creature inside and pulls it 15 feet toward you without provoking opportunity attacks.\n\nAt the start of your turn, regain 10 HP per hostile creature inside the Domain, up to 50 HP. Snatch has a reach of 30 feet inside. The Domain ends early if you drop to 0 HP."
      },
      "Maximum: WINTER'S MOTHER": {
        "text": "For 1 minute, you cannot be moved against your will, the damage reduction from The Forest Outlasts increases to 20 and Snatch costs 0 CE.\n\nEach hostile creature starting its turn within 60 feet must succeed on a Constitution saving throw against your technique DC or gain 1 level of exhaustion. It can instead kneel and drop its weapons to avoid this effect for that turn."
      },
      "The Basket Is Never Full": {
        "text": "If the basket contains any Devoured creatures, they cry out. Each hostile creature within 60 feet that can hear them must succeed on a Wisdom saving throw against your technique DC or become frightened for 1 minute. Repeat the save at the end of each turn, ending the effect on a success. Gain temporary HP equal to 10 × the number of Devoured creatures in the basket (maximum 100)."
      },
      "Into the Basket": {
        "text": "Every creature grappled by you within 15 feet must succeed on a Strength saving throw against your technique DC or be Devoured alive. On a success, the grapple ends."
      },
      "She Eats the Vanguard": {
        "text": "Make a melee bite attack with 15-foot reach. Add your proficiency bonus and Strength modifier to the attack roll. On a hit, deal 6d12 + your Strength modifier bludgeoning damage. If the target drops to 0 HP, it is Devoured and you regain HP equal to half the damage dealt."
      },
      "The Woods Close": {
        "text": "For 1 minute, hostile creatures treat the ground within 30 feet of you as difficult terrain. You ignore this effect."
      },
      "Snatch": {
        "text": "When a creature within 15 feet of you misses you with an attack, or when you succeed on a saving throw against its effect, you can grapple the creature (escape DC = your technique DC). While grappled by you, it can hear only The Cry."
      },
      "The Forest Outlasts": {
        "text": "At the start of your turn, regain 15 HP unless you have taken fire or radiant damage since your last turn. The first time each round you would take damage, reduce it by 10. You cannot be banished, turned or possessed."
      },
      "The Cry": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Constitution modifier. You are Huge. When an attack lets you choose a single target, including your bite, target the nearest eligible hostile creature. Determine ties randomly. No effect can direct that attack to a specific target. Snatch affects the creature that triggered it. The Cry, Into the Basket, your Maximum and your Domain affect every creature meeting their own criteria.\n\nDevoured. When you reduce a creature to 0 HP or use Into the Basket to capture it, the creature enters the basket alive. While you live, revival, resurrection, scrying and sending cannot reach it. If you die, all Devoured creatures emerge stable at 0 HP.\n\nA creature can use its action to pull a captive free by winning a Strength contest against you. An attempt counts as an attack against you for Snatch.\n\nThe Cry is continuous. At the start of its turn, a creature within 60 feet that can hear you must succeed on a Wisdom saving throw against your technique DC or be frightened of you until the start of its next turn. A successful save grants immunity for 1 minute. Covering or plugging its ears deafens a creature. While deafened it cannot hear the cry and has disadvantage on Perception checks."
      }
    },
    "ranavalona-i": {
      "THE ANCESTORS' SCHEDULE": {
        "text": "Once per long rest when you would drop to 0 HP, return to half your maximum HP instead. Declare every hostile creature within 60 feet a Trespasser. Apply the usual rules for choosing whether to become a guest. Your Rot the Line costs 0 CE until the end of your next turn."
      },
      "Maximum: MADAGASCAR UNVIOLATED": {
        "text": "You gain resistance to all damage, cannot be moved against your will, and any Trespasser that hits you with an attack takes 2d10 force damage. Your Declaration range becomes 1 mile for the duration."
      },
      "The Edict of Spoilage": {
        "text": "Name a type of supply aloud, such as powder, rations, medicine or fuel, and choose a damage type. For 1 minute, each Trespasser within 120 feet that relies on the supply has disadvantage on Constitution saving throws and vulnerability to the chosen damage type. A Trespasser can avoid both effects by dropping, discarding or destroying all supplies of that type it carries."
      },
      "The Quarantine": {
        "text": "Create a 60-foot-radius zone centered on you. Trespassers inside can leave freely. Any Trespasser attempting to enter is pushed to the nearest unoccupied space outside the boundary. You can dismiss the zone early without an action."
      },
      "Landing Parties Lose Their Way": {
        "text": "Trespassers that start their turn in the aura must succeed on a Wisdom saving throw against your technique DC or become lost until the start of their next turn. While lost, they cannot take reactions, cannot take bonus actions, and attack rolls against them have advantage. A lost creature that uses its action to move away from you and takes no hostile action is spared the effect that turn."
      },
      "The Maps Lie": {
        "text": "When a Trespasser within 120 feet of you teleports or uses magical movement, you redirect the destination up to 60 feet to a point of your choice (Wisdom saving throw against your technique DC negates). The traveler can instead cancel the movement and remain safely in place. The action and resources used for the movement remain spent."
      },
      "The Shore Rejects": {
        "text": "Trespassers have disadvantage on saving throws against your technique features while standing on ground within 60 feet of you. Your allies within 60 feet of you cannot be moved against their will."
      },
      "Rot the Line": {
        "text": "Your technique save DC is 8 + your proficiency bonus + your Constitution modifier. Your hostile features target declared Trespassers.\n\nIt Is Declared. As a bonus action, spend 1 CE to declare any number of creatures you can see within 120 feet Trespassers for 1 hour. This is not an attack. Trespassers treat all terrain within 60 feet of you as difficult terrain.\n\nA declared creature may immediately kneel and declare itself a guest. It reveals its name, number and purpose to you and ceases to be a Trespasser for the rest of the original hour. A guest who willingly attacks or harms you or your allies, imposes a hostile effect on any of you or directly assists an attack against any of you becomes a Trespasser for the remaining duration. It cannot kneel a second time to avoid this Declaration. Accidents and compelled actions do not count.\n\nRot the Line. As an action, spend 2 CE to force one Trespasser within 60 feet to make a Constitution saving throw against your technique DC. Until the end of your next turn, its speed is halved. On a failed save, it also has disadvantage on attack rolls."
      },
      "THE UNINVADABLE ISLAND": {
        "text": "Post the edict. Disclose three inspections. Only actual declared Trespassers face them. Keep the normal first chance to kneel and become a guest, with the existing exception for a second Declaration. Show each Trespasser the nearest boundary point and a passable route. While inside, allies cannot be moved against their will, have advantage on saves and ignore difficult terrain.\n\nMarch out. On a Trespasser’s turn it can take no hostile action and spend movement toward the nearest edge, or stay if it is already there or physically prevented from moving. Such a march is safe. At the boundary a marching Trespasser can step outside without an action. This one-way exit overrides a closed barrier. Returning requires ordinary entry.\n\nInspection. At initiative count 20 after clashes check each Trespasser that has had a turn inside since opening or the prior inspection. Someone who knowingly chooses hostility or refuses the march makes a Constitution saving throw against your Domain DC. Failure adds one level of exhaustion. On a success, the creature avoids the exhaustion penalty until its next turn. No check for guests, marchers, forced detours, incapacitated creatures, protected creatures or contested space. Count each person once.\n\nFinish. When the last Trespasser leaves or becomes a guest, or after the third inspection, collapse. Clear the ally benefits. Existing Declarations and exhaustion follow their normal recovery. There is no sure-hit. A brief opening never counts a missed march.\n\nExample. A sentry moves 10 feet toward the shore, then a shove sends them back. They did not attack, so the inspection spares them. A raider who attacks en route must save."
      }
    },
    "roy-mata": {
      "The Three Hundred": {
        "text": "For 1 minute retinue AC becomes +6 even when empty. A spoken doubling can still reach +8 if at least one guest stands. The Retinue Answers makes four strikes even if you have fewer than four guests. Additional strikes grant no extra guests to dismiss. Your own hits gain twice PB force against Witnessed creatures that actually damaged you since their current mark opened, including the opening wound. The spirit strikes retain their own single PB rider. If the mark came only from a gift or your Domain, use the normal bonus. Track qualifying damage separately."
      },
      "Retoka · The Witness Drum": {
        "text": "When the Domain opens, allies inside gain temporary HP equal to Strength modifier + PB, minimum 1, and protection from fear while benefiting from the law. At initiative count 20 every exposed hostile takes 2d8 force plus Domain dice, no save, and becomes Witnessed even if immune to the force. A brief expansion grants the opening temporary HP and one round of the damaging effect. Marking is distinct from payment. Suppression blocks new compulsory marks and the law’s damage. Existing marks remain."
      },
      "Maximum · The Whole Island Stood": {
        "text": "For 1 minute restore dismissed ordinary guests and fill the remaining places to 12 with temporary guests. Ordinary AC cap stays +6, or +8 after speaking. Spend temporary guests first if desired. Become resistant to all damage. Each creature damaging you becomes Witnessed. The Retinue Answers costs 0 CE and still requires your bonus action. At expiry the temporary guests depart. Restored ordinary ones remain unless dismissed anew."
      },
      "The Mortuary Feast": {
        "text": "Identify all Witnessed creatures within range before healing. Roll 3d8 + your Strength modifier once (minimum 0). Each ally in range other than you regains that much HP. Each creature identified at the start takes 2d8 psychic damage without a save and loses its mark. Apply new marks from The Feast Seats Its Enemies afterward. Those marks cannot trigger another payment during this action."
      },
      "The Island Is Tapu": {
        "text": "Within 30 feet of you, hostile creatures have disadvantage on attacks against others. They may leave the radius normally, with no restraint or special exit penalty. The attack-target penalty ends outside it. Disadvantage from the door duty does not stack with this penalty."
      },
      "Second Burial": {
        "text": "With at least one standing guest, when an ally takes damage after defenses, roll 3d10. Take any amount of that damage up to the roll or the total damage, whichever is lower. The ally takes the remainder. Use temporary HP normally. Neither recipient applies a second resistance, reduction or transfer. This consumes the reaction and CE, no dismissal. The source becomes Witnessed if you take positive damage."
      },
      "The Retinue Answers": {
        "text": "Choose up to two different standing guests. Each makes one melee technique attack at PB + STR against a creature within 30 feet for 1d8 + STR force. Each hit against a Witnessed target deals extra force damage equal to your proficiency bonus once. These are spirit strikes, never separate turns. A seated guest may attack without dismissal."
      },
      "The Names Are Spoken": {
        "text": "Speak at least one standing name. Until your next turn ends, double the current retinue AC bonus, maximum +8, and Witnessed enemies have disadvantage on saves against this technique. Recalculate if someone departs. Assign one named standing guest to a duty until replaced, dismissed or the encounter ends. Only one duty can be active.\n\nAt the door. Name one visible Witnessed attacker within 30 feet. It makes a Wisdom saving throw or the first attack it makes against another creature before your next turn ends has disadvantage. This save uses the just-spoken penalty.\n\nBeside a friend. Designate a willing ally within 10 feet. While that ally stays within 10 feet, you may dismiss this guest with the same reaction to reduce the ally’s damage by 2d8 instead of your own.\n\nAt the drum. Learn one Witnessed creature’s current direction within 60 feet. If it clears the mark voluntarily, you may immediately move 5 feet without provoking once before the duty ends. Forced collection grants no extra movement."
      },
      "The Fifty-Three": {
        "text": "At dawn, choose a number of willing retinue spirits equal to your proficiency bonus, up to six. Undismissed spirits remain available between encounters. Each gives +1 AC, maximum +6. When you would take damage, use your reaction to dismiss one standing spirit and subtract 2d8 before resistance, to a minimum of 0. A dismissal removes its AC and duty immediately until dawn. Starting another encounter does not restore dismissed spirits. The spirits have no independent bodies or turns and cannot be turned or commanded as undead."
      },
      "Witness This": {
        "text": "When a creature damages you, mark it Witnessed until the encounter ends. Damage taken by temporary HP qualifies. A fully prevented hit, self-payment or passive environmental injury does not. Your hits against it deal extra force damage equal to your proficiency bonus. One mark per creature. Further damage refreshes the mark without stacking. On its turn a marked creature may freely take 2d8 psychic to acknowledge the wound and clear its mark. Announce this exit when marking it. No saving throw is required. Later damage can trigger a new mark. Paying or collecting clears the mark before resolving the payment. The payment cannot create another mark."
      }
    },
    "michael-jackson": {
      "Thriller — Night of the Living Dead": {
        "text": "Everybody Dance. When this enclosed Domain stabilizes, roll 1d8 five times to determine the sequence. You and each chosen creature instantly learn the sequence, timing, Misstep rules and consequences, regardless of language. This information is the non-damaging sure-hit. Successful anti-domain protection suppresses Everybody Dance for the protected creature while the sure-hit is suppressed. Ordinary attacks and technique rolls resolve normally.\n\nAt the next initiative count 20, start the first step. At each following count 20, a creature that failed to complete the current step gains 1 Misstep. Then begin the next step.\n\n1. Moonwalk. Spend at least 15 feet of movement gliding backward.\n\n2. Side Slide. Spend at least 10 feet moving laterally before ending your turn.\n\n3. Spin. Spend 10 feet of movement to spin fully in place.\n\n4. Toe Stand. Use your bonus action to stand on your toes and maintain the pose.\n\n5. Kick & Snap. Replace one attack with an unarmed strike. If you would not attack, use your bonus action to make the strike.\n\n6. The Lean. Use your reaction to hold the leaning pose. Reduce forced movement against you by 10 feet until your next turn.\n\n7. Freeze. After completing your action, spend 10 feet of remaining movement and make no further voluntary movement that turn.\n\n8. Full Combination. Roll twice, rerolling any further 8s. Complete both steps.\n\nImprovisation. A creature unable or unwilling to follow the step may attempt a Dexterity (Acrobatics) or Charisma (Performance) check against your CE save DC at the end of its turn. Success completes the step. Failure counts as a Misstep.\n\nMissteps. The first Misstep is visible. Neither the first nor second imposes a numerical penalty. On the third, the creature becomes a Living Dead Backup Dancer until Thriller ends.\n\nA Dancer retains its HP, AC, saves, walking speed, ability scores and basic weapon and unarmed attacks. It cannot take reactions or activate Innate Techniques, Maximum Techniques, Domain Expansion, RCT or active cursed-tool abilities. It counts as both Undead and its original type and automatically completes all Thriller steps.\n\nYou control each Dancer’s movement. It uses its action for one basic attack against an eligible non-Dancer you choose. If no such target exists, it Dodges.\n\nAfter the fifth step, choose Encore or Finale.\n\nEncore. Generate another five-step sequence. Existing Missteps and Dancers remain.\n\nFinale. Each Dancer may immediately move up to half its speed without provoking opportunity attacks and make one basic attack against an eligible non-Dancer you choose. Set your Performance to its maximum, move up to your walking speed without provoking opportunity attacks and make one weapon attack or unarmed strike. You can add 6 POP Dice with Beat It without spending Performance. Then end the Domain and apply normal Technique Burnout."
      },
      "Blue Gangsta": {
        "text": "Consume all current Performance. Move up to 20 feet per point of Performance consumed along one continuous path. This movement does not provoke opportunity attacks. You may traverse walls, ceilings, liquids, hostile spaces, and unsupported gaps. You still cannot pass through solid matter and must end in an unoccupied space you can physically occupy.\n\nEach chosen creature you pass within 5 feet of makes one Dexterity saving throw. On failure it takes force damage equal to 2 POP Dice per point of Performance spent + your CE modifier and falls prone. On success it takes half damage and does not fall prone. A creature is affected only once per use.\n\nAfter resolving Blue Gangsta, choose your facing and finish in a pose. Until the beginning of your next turn, creatures damaged by Blue Gangsta cannot gain advantage against you solely from flanking, facing, or positional orientation. Blue Gangsta is save-based area damage and cannot critically hit or Black Flash."
      },
      "HIStory": {
        "text": "Your POP Die becomes d12 and your Performance maximum becomes 6. When you roll initiative and are not surprised, begin with 2 Performance. At maximum Performance, enter Perfect Performance. Dangerous and Invincible remain active. Opportunity attacks against you have disadvantage. You can move through open air during your movement. This is not a flying speed. If you end movement unsupported, gravity resumes normally."
      },
      "Don't Walk Away": {
        "text": "This Cursed Technique Reversal requires Reverse Cursed Technique. Level 14 is suggested.\n\nWhen a creature you can perceive within 60 feet starts moving, use your reaction and spend 4 CE, 20 RCT Healing Reserve and 2 Performance. The creature makes a Constitution saving throw against your CE save DC. On a failure, its movement ends immediately and its speed becomes 0 until the end of the current turn. On a success, it can continue moving but loses 10 feet of remaining speed for the turn.\n\nYou must perceive the movement. You cannot interrupt a resolved effect or undo completed teleportation. This does not stun, paralyze or remove an action."
      },
      "This Time Around": {
        "text": "When you are hit by an attack or fail a Dexterity saving throw, retrace your own movement and return to your Remembered Mark before the triggering effect resolves. You move without teleporting or provoking opportunity attacks.\n\nIf the attacker can no longer legally reach or target you, the attack misses. If you have left an area of effect, you are unaffected by it. If the effect can still legally reach the Remembered Mark, resolve it normally. You cannot use This Time Around if the retraced route has become physically impossible to traverse."
      },
      "Invincible": {
        "text": "Your POP Die becomes d10 and your Performance maximum becomes 5. While at 4 or more Performance, Dangerous improves into Invincible. Your Dangerous speed bonus becomes +20 feet. When a Dexterity saving throw would normally deal half damage on a success, you take no damage on success and half on failure. Rock with You ignores magical difficult terrain unless that terrain specifically prevents supernatural movement or suppresses cursed techniques."
      },
      "Another Part of Me": {
        "text": "Once during each use of Rock with You, make one abrupt change in direction (including a complete reversal) without losing movement. You may also move through the space of a hostile creature during Rock with You as difficult terrain if it is no more than one size larger than you. You cannot end there."
      },
      "Dangerous": {
        "text": "Your POP Die becomes d8 and your Performance maximum becomes 4. While you have at least 3 Performance, Dangerous grants the following benefits. They end immediately if you fall below 3 Performance.\n\nYour walking speed increases by 10 feet. You have advantage on Dexterity saving throws against effects you can perceive. Standing from prone costs 5 feet of movement.\n\nDuring your turn, you may move across vertical surfaces and liquids without falling during that movement. The first 5 feet of ordinary movement you take each turn do not provoke opportunity attacks."
      },
      "Remember the Time": {
        "text": "At the beginning of each of your turns, the space you occupy becomes your Remembered Mark until the beginning of your next turn. Starting at level 11, This Time Around lets you return to this space."
      },
      "Smooth Criminal": {
        "text": "When an attack you can perceive would hit you, add your proficiency bonus to AC against that attack only. If this turns the hit into a miss, immediately move up to 10 feet without provoking opportunity attacks. This counts as King of POP movement and can grant the once-per-round defensive Performance. If the attack still hits after the AC increase, reduce its damage by 1 POP Die + your CE modifier instead."
      },
      "Beat It": {
        "text": "When you hit with a weapon attack, unarmed strike, or direct damaging technique attack after voluntarily moving at least 10 feet this turn, spend up to 3 Performance. Add 1 POP Die of force damage per Performance spent. For every Performance spent, choose yourself or the struck creature and move that creature 5 feet. A hostile creature cannot be moved this way if it is more than one size larger than you.\n\nBeat It dice are part of the original strike and count for qualifying critical hits and Black Flash. Spend Performance before gaining any new Performance from the same hit."
      },
      "Rock with You": {
        "text": "Move up to half your walking speed. This movement does not provoke opportunity attacks, ignores nonmagical difficult terrain, may change direction freely, does not consume your ordinary movement, and counts toward Slave to the Rhythm. You need a physical path and interact with hazards normally. You cannot teleport, pass through solid objects or end inside another creature."
      },
      "Slave to the Rhythm": {
        "text": "Your POP Die starts at d6 and you can hold up to 3 Performance. At level 6, these become d8 and 4. At level 11, they become d10 and 5. At level 18, they become d12 and 6. Spending Performance can end the benefits of Dangerous, Invincible or HIStory.\n\nOffense. Once on each of your turns, after voluntarily moving at least 10 feet, hit a hostile creature with an attack or cause it to fail a saving throw against King of POP. Gain 1 Performance after the effect resolves. Harmless objects, allies, willing training targets and other non-hostile creatures cannot grant Performance.\n\nDefense. Starting at level 3, gain 1 Performance once per round when a King of POP reaction causes an attack to miss you or lets you avoid a damaging effect entirely.\n\nLosing Performance. At the end of a turn in which you neither moved at least 10 feet voluntarily nor attempted an attack or offensive King of POP effect, lose 1 Performance if you have any. Incapacitation reduces Performance to 0. Lose all remaining Performance 1 minute after meaningful combat ends.\n\nYou can move your own body through the positions described by these features. They do not grant telekinesis, unrestricted momentum control, manipulation of time, frames or another creature’s CE rhythm, or automatic extra attacks. Teleportation requires a feature that explicitly allows it."
      }
    },
    "jiang-wei": {
      "The Gallbladder of the Dou": {
        "text": "When you drop to 0 HP, remain conscious and fighting for 1 minute. Set and hold Expeditions at their maximum. Gain 2d8 force on each spear attack hit. The printed CE activation costs of this technique, including its own Camp, Maximum and expansion, become 0. Other techniques, enhancements, RCT, general defenses and mandatory surcharges retain their prices.\n\nAction, Focus, use, sign and Burnout requirements still apply. A count-spending feat still requires the full amount. Restore the fixed count immediately after paying it. No second Maximum this fight.\n\nSuspend ordinary unconsciousness and death saves at 0 for this minute. Damage can still kill outright. Healing does not end the offensive benefits. Track whether you actually regained at least 1 HP during the minute. If you never did, you die when it ends. If healed and later back at 0, resume ordinary unconsciousness and death saves then. No repeat trigger that day."
      },
      "Nine Expeditions Against Wei": {
        "text": "An exposed hostile at the start of its turn takes 2d8 force plus 1d8 per completed round since opening, maximum +5d8, plus the applicable Domain dice. No saving throw is required. Count a completed round each time initiative returns to the opening point. No additional damage at opening or count 20. A brief expansion has one immediate base event only. Suppression skips the event. Skipped damage does not carry over.\n\nAt the start of each of your turns inside the active Domain, gain 1 additional Expedition within the cap. Opening ends Camp Focus. A rival suppressing the law in the overlap does not erase this personal gain."
      },
      "The Spearhead, Perfected": {
        "text": "Double the opening force damage from Inherited Spear. The Standard of Shu now adds 4 force damage. Your own weapon attacks ignore resistance to force. No effect on immunity or another wielder’s attack."
      },
      "Maximum · The Tenth Expedition": {
        "text": "Set your count to its limit immediately. Make three separate attacks with a spear you can use, each adding 5d8 force on a hit. Choose legal targets individually. One thrown spear must return before it can be thrown again. Resolve Inherited Spear against the hits, including the later-hit limit. This is not the Attack action. Reaching 5 Expeditions grants no extra attack during this Maximum."
      },
      "No Unfinished Campaigns": {
        "text": "When you reduce a genuine enemy to 0 HP, gain temporary HP equal to twice your current count. These temporary HP can replace existing temporary HP but do not stack with them. Staged defeats grant no benefit."
      },
      "The Expeditions Compound": {
        "text": "Your ordinary gain at each combat turn start becomes 2 instead of 1. Your limit remains twice your proficiency bonus. Spending immediately changes threshold benefits. Future turn gains restore spent count normally."
      },
      "The Ninth Camp": {
        "text": "For 1 minute create a 20-foot radius around you. Disclose the rule. Suppress opposing sure-hits locally for yourself and protected allies. Other allies inside add your PB to weapon damage rolls, once per hit using the weapon’s damage type. The Standard can add its own force. This specific Camp has no absorbing HP, free reaction opening, Refinement attack or clash score. The separate basic or New Shadow Style options do not waive the Camp’s cost or grant its damage bonus. Ending the Camp causes no expansion Burnout."
      },
      "Expedition’s Momentum": {
        "text": "While you have at least 3 Expeditions, your weapon attacks score a critical on 19–20. While you have at least 5 Expeditions, once on your turn when taking the Attack action you may make one additional weapon attack as part of it. Recheck the threshold before taking that attack. Never add it to the Maximum, reactions or another bonus attack. The normal cap of 4 at levels 3–4 delays this second benefit until level 5."
      },
      "The Defector’s Step": {
        "text": "When a creature misses you with an attack, move up to half your speed without provoking opportunity attacks. You must follow a traversable path and cannot teleport."
      },
      "The Standard of Shu": {
        "text": "Raise a standard or spear. Other willing allies within 30 feet of you deal 2 extra force damage on each weapon hit while in the aura. One active banner. Replanting moves the standard or refreshes its duration. The flat bonus does not stack."
      },
      "Inherited Spear": {
        "text": "On the first hit of each of your turns with a spear, pike, or comparable polearm, deal extra force damage equal to your Expedition count. On later hits with those weapons that turn and on hits outside your turn, use the lower of your count and your proficiency bonus. At level 18, double the count before applying the limit. A thrown spear qualifies. Attacks with other weapons gain no benefit from holding a spear. A miss does not use up your first-hit bonus."
      },
      "The expedition record": {
        "text": "When you roll initiative for a genuine combat, set Expeditions to 0. Gain 1 at the start of each of your turns, up to twice your proficiency bonus. Clear the count at encounter end. No accumulation during travel, harmless sparring, initiative manipulation or attacking helpless props. The same continuing engagement does not restart uses.\n\nRecord one concrete objective when you set out. If the party retreats, loses ground or fails that objective against actual resistance, note one real obstacle encountered and a plausible route you learned. Keep one route between encounters. On a later attempt at that same objective, spend it on your turn without an action. You and one willing ally who sees your signal within 30 feet each move up to 10 feet along that approach without provoking opportunity attacks. Ignore nonmagical difficult terrain on these steps. This movement grants no free attack, teleportation or passage through solid barriers. One route claim per encounter. Erase on success. A staged failure grants nothing."
      }
    },
    "liu-bowen": {
      "Domain Expansion — The Shaobing Song: What Was Foretold": {
        "text": "The sure-hit applies continuously. Each time a hostile creature inside the Domain takes an action, it triggers a verse and has disadvantage on its next d20 roll without a saving throw. Taking no action avoids this trigger."
      },
      "Maximum — Shaobing Song, Sung Aloud": {
        "text": "Recite the prophecy aloud. Each enemy within 60 feet makes an Intelligence saving throw. On a failure, the next action it takes triggers a verse. It takes 4d8 psychic damage and has disadvantage on its next two d20 rolls."
      },
      "The Dynasty’s Horoscope": {
        "text": "When you roll initiative, compose up to PB verses without an action or CE, subject to the current cap. At level 20 the once-per-long-rest minute of free composition still obeys the cap. Write before the trigger. A special verse from the Maximum or Domain uses its printed effects without adding ordinary fulfillment damage."
      },
      "Read the Court": {
        "text": "You have advantage on Insight checks. Enemies have disadvantage on Deception checks against you."
      },
      "Stargazer’s Patience": {
        "text": "Regain 1 CE on natural expiry of a paid, unfulfilled verse. No CE from deliberately discarding verses or letting a free composition expire."
      },
      "One event, one fulfillment": {
        "text": "Each prophet can fulfill one verse per event. If several ordinary verses would trigger from the same declared action, choose one before any rolls. Resolve its damage and rider. Other matches remain for later distinct actions until expiry. All attacks of one Attack action are one event. Moving in segments within a turn counts as one movement event. Completing a cast predicted by Counter-Verse is part of that same casting event."
      },
      "Fulfillment Lands and Counter-Verse": {
        "text": "When an ordinary verse is fulfilled, it also deals 2d8 psychic damage. Choose advantage or disadvantage before rolling.\n\nCounter-Verse. As a reaction for 2 CE when a visible creature within 60 feet starts casting a technique, write a verse triggered by finishing that cast. It resolves after the cast and cannot retroactively penalize its rolls. An interrupted cast leaves the verse waiting. You cannot resolve this and an ordinary prediction for the same cast."
      },
      "Cast the Verse": {
        "text": "Name one visible creature within 60 feet and a recognizable action such as moving, making an attack or casting a technique. Announce the trigger. Hold up to PB verses. The Song Remembers applies from level 1, so unfulfilled verses expire after 10 minutes."
      }
    },
    "sima-yi": {
      "The Sima Succession": {
        "text": "When you would drop to 0 HP, stay at 1 HP and restore Patience to its maximum immediately. This grants neither another reaction nor another turn."
      },
      "The Wall, Perfected": {
        "text": "At maximum Patience, attacks against you have disadvantage. If your Patience was at its maximum immediately before paying for Xicheng’s Lesson, its attack scores a critical hit on 19–20. Spending the point drops your defense immediately. Dodge can still protect you."
      },
      "Maximum • The Empty Throne": {
        "text": "Gain 2 Patience at the start of each turn. Enemies cannot choose you as the target of an attack or technique requiring sight. Areas, blind attacks permitted by their own rules and hazards still work. You cannot redirect an attack that cannot legally target you.\n\nWhen the effect expires or you dismiss it on your turn without an action, make one weapon attack against each enemy of your choice within 10 feet. The technique extends melee reach to 10 feet for this release only. Each hit deals 1d8 extra force damage per point of Patience held at release. After all rolls, reset Patience to 0 even if nobody was in reach.\n\nIf you lose Focus or become incapacitated, lose all Patience without making the attacks. Starting another Focus effect counts as breaking this one unless you dismiss first."
      },
      "Wuzhang’s Accounting & Regent’s Authority": {
        "text": "Your Patience limit increases to twice your proficiency bonus. Xicheng’s Lesson adds 2d8 force damage on a hit. While you hold 3 or more Patience, other allies within 30 feet gain +1 AC. Check immediately after every expenditure, including before a redirected attack."
      },
      "The Siege That Waits": {
        "text": "Announce the Haste Decays rule. Enemies within 15 feet of you cannot benefit from advantage on attacks against you. Remove those advantage sources before checking disadvantage. Gain 1 Patience at each turn start while it stands. Apply normal Simple Domain erosion and protection."
      },
      "The Camp Examined": {
        "text": "You have advantage on Insight checks. Creatures attempting to deceive you have disadvantage on Deception. Inspecting an empty camp can reveal which trail shows a deliberate decoy through a successful Insight check against the deceiver’s result."
      },
      "Outlast": {
        "text": "Begin combat with 0 Patience. You can hold up to your proficiency bonus. Lose all Patience at encounter end. Once on your turn, gain 1 Patience when you take the Dodge action. The first hostile attack to miss you before your next turn following that Dodge earns 1 more, before any counter. Ignore gains above your cap.\n\nWhile that Dodge lasts, when a visible enemy declares an attack on an ally within 5 feet of you, spend 1 Patience and your reaction before the roll to become the target if you are an eligible target. Resolve against your AC with normal Dodge benefits. A miss can grant Patience, but you have spent the reaction needed for Xicheng’s Lesson. You need not swap spaces."
      },
      "Domain Expansion • The Nine-Year Wait": {
        "text": "Time favors the patient. At initiative count 20 after clashes each hostile inside receives a delay until the next count or collapse, without an attack or initial save. While delayed it loses its bonus action and reaction. It still has its action and movement.\n\nEnding the delay. At the start of its own turn a delayed creature may set all its speeds to zero until turn’s end to clear the delay immediately. This requires at least one positive speed and the ability to move willingly. Forced movement does not break the choice. Clearing a delay never refreshes a spent reaction.\n\nDefense. A protected hostile makes a Wisdom saving throw against your Domain DC at the count. Success avoids the delay. Contested space suppresses it locally. You gain 1 Patience at the start of each of your turns while the Domain stands, up to PB. The Siege That Waits is a separate Simple Domain. It does not grant additional Patience while this Domain is active.\n\nExample. A runner keeps moving and loses their bonus action. A sentry holds position to keep theirs. If the sentry already reacted this round, waiting grants no extra reaction."
      }
    },
    "chen-shou": {
      "Domain Expansion — Records of the Three Kingdoms: What Was Written": {
        "text": "The No Revision sure-hit applies continuously. No creature inside the Domain can reroll a d20. Features that grant rerolls fail inside. Advantage and disadvantage apply normally to the initial roll."
      },
      "Maximum — The Verdict of History": {
        "text": "Choose one enemy within 60 feet. It must succeed on a Wisdom saving throw or be unable to benefit from advantage on any d20 roll for 1 minute."
      },
      "The Standard History": {
        "text": "Bring one actual entry from the previous combat into a new fight if available. Refresh its one-minute duration and clear its read mark. This exception does not restore other expired entries."
      },
      "Write Truthfully": {
        "text": "The GM determines whether the event you attempt to record occurred. If it did not, you take 3d8 psychic damage and lose all held entries."
      },
      "The Record, Perfected": {
        "text": "You can hold twice your proficiency bonus in entries. A Read-back may now impose disadvantage on a perceived enemy’s matching roll instead of assisting an ally. Choose before rolling. A deliberately fabricated record still costs all held entries and deals 3d8 psychic damage to you."
      },
      "The Archive": {
        "text": "Create a 15-foot Simple Domain. Entries made inside last at least until the Domain ends. One Read-back can cover all allies inside making matching rolls against the same event, such as one blast. It cannot cover unrelated later rolls. Heaven Keeps Accounts can record an ally’s successful technique save within 60 feet for free once the result is known."
      },
      "Third Person Only": {
        "text": "You can never record your own rolls."
      }
    }
  };
  function playerFigure(entry) {
    const rules=own(displayRules,entry.id);
    if (!rules) return entry;
    const show=feature=>{
      const rule=feature && own(rules,feature.name);
      return rule ? {...feature,...rule} : feature;
    };
    return {...entry,features:(entry.features || []).map(show),maximum:show(entry.maximum),domain:show(entry.domain),l20:show(entry.l20)};
  }
  function figures() {
    return (w.CODEX?.techniques || []).filter(e => !e.canonical_id).map(playerFigure);
  }
  function progression(entry) {
    if (!entry) return [];
    if (entry.features && entry.revision === 21 && !entry.canonical_id) {
      return entry.features.concat([entry.maximum,entry.domain,entry.l20])
        .filter(Boolean).sort((x,y)=>x.level-y.level).map(f=>({
          level:f.level,title:f.name,cost_line:f.cost_line||'',kind:f.kind,
          ...(f.domain_anchor?{domain_anchor:f.domain_anchor}:{}),
          rules:(f.cost_line ? f.cost_line+' · ' : '')+f.text,
          pinnacle:['maximum','domain'].includes(f.kind) ? f.kind : ''
        }));
    }
    return own(w.DOSSIER_LEVELS,entry.canonical_id||entry.id) || [];
  }
  function registerFigures() {
    const rows=w.DOSSIER_LEVELS=w.DOSSIER_LEVELS||{};
    figures().filter(e=>e.revision===21).forEach(e=>{rows[e.id]=progression(e)});
  }
  function tenShadowLimits(level) {
    return {slots:level>=11?3:level>=3?2:1,freeCommands:level>=11?2:level>=6?1:0};
  }
  function opening(id,lv,ordinary,radius) {
    let cost=ordinary, note='',manual=false;
    if (['e146','e147','e151','e153'].includes(id)) cost-=10;
    if (id==='e036') {
      cost-=lv>=18?14:lv>=11?12:10;
      note='Requires '+(lv>=18?3:lv>=11?4:5)+' temporary CE. Use the arena tracker.';
      if(lv>=18)radius=Math.max(120,radius);
      manual=true;
    }
    if (id==='e162') {
      cost=Math.min(lv>=18?4:lv>=11?5:6,ordinary-14);
      radius=Math.max(radius,lv>=18?120:lv>=11?90:0);
    }
    if(id==='e100')cost-=12;
    if(id==='e274'){manual=true;note='Use the Stored Luck tracker to roll the variable cost and resolve calls.';}
    if(id==='e541'){manual=true;note='Open and deal in the deck tracker.';}
    if(id==='e182') radius=Math.max(90,radius);
    if(id==='e198') note='False Dawn is a rules Domain. Pick one eligible watcher. First to six closes the Domain. Caster victory grants Apex Predator for one minute before Burnout and exhaustion. Otherwise apply both immediately. No sure-hit.';
    if(id==='e012') {note='Two standard openings free per long rest. Pay the listed price after both.';manual=true}
    if(id==='e052') {note='Requires at least one lifetime Bloom.';manual=true}
    if(id==='e037') {note='Meet the open-barrier prerequisite. Follow First Ignition for the initial reaction.';manual=true}
    if(id==='e045') note='Open edges at any Refinement.';
    return {price:Math.max(1,cost),radius,note,manual};
  }
  function migrate(c) {
    if (!Array.isArray(c.techniques)) return c;
    const copied={};
    const backup = field => {
      if(c[field] !== undefined && !own(copied,field)) copied[field]=JSON.parse(JSON.stringify(c[field]));
    };
    const seen=new Set(),originals=new Set(),destinations=new Set(),pending=new Set(c.retrainFeats||[]);
    const before=c.techniques;
    const active=[];
    let converted=false;
    for(const t of before) {
      if (!t || typeof t.id!=='string') { active.push(t); continue }
      const from=t.id, id=resolve(from);
      originals.add(from);
      destinations.add(id);
      const linked=(w.CODEX?.techniques||[]).some(f=>f.id===from&&f.canonical_id===id);
      const to=from!==id||linked?'originals':t.catalog;
      if (id!==from || t.catalog!==to || seen.has(id)) {
        backup('techniques');
        converted=true;
      }
      if(!seen.has(id))active.push(Object.assign({},t,{id,catalog:to}));
      seen.add(id);
      for(const key of new Set([from,id])) {
        const record=own(c.grants,key);
        if(!record||typeof record!=='object')continue;
        const rename=own(migrations.grants,id)||{};
        const list=own(w.DOSSIER_LEVELS,id)||[];
        if (key!==id && !own(c.grants,id)) {backup('grants'); c.grants[id]={}}
        const dest=own(c.grants,id);
        for(const [prop,val] of Object.entries(record)) {
          if (!val || ['__proto__','constructor','prototype'].includes(prop))continue;
          let fixed=prop;
          if(prop.startsWith('early:'))fixed='early:'+(own(rename,prop.slice(6))||prop.slice(6));
          if(['domain','maximum'].includes(prop)){
            const first=list.find(row=>row.kind===prop);
            if(first)fixed='early:'+first.title;
          }
          if((key!==id || prop!==fixed) && !own(dest,fixed)){
            backup('grants');
            dest[fixed]=val;
          }
          // Converted grants have one switch. Clearing it must persist across reloads.
          if(prop!==fixed && key===id){backup('grants');delete dest[prop]}
        }
        if(key!==id){backup('grants');delete c.grants[key]}
      }
    }
    if(converted)c.techniques=active;
    const sourceIds=[...new Set([...originals,...destinations])];
    function name(n,field){
      if(typeof n!=='string'||!n)return n;
      const replacements=new Set();
      for(const key of sourceIds) {
        const f=own(own(migrations.feats,key),n);
        if(f)replacements.add(f);
        if(own(migrations.retrain,key)?.includes(n))pending.add(n);
      }
      if(replacements.size!==1){if(replacements.size>1)pending.add(n);return n}
      backup(field);
      return [...replacements][0];
    }
    if(Array.isArray(c.feats))c.feats=c.feats.map(n=>name(n,'feats'));
    if(c.backgroundFeat)c.backgroundFeat=name(c.backgroundFeat,'backgroundFeat');
    if(c.ancestryPicks?.sorcererFeat)c.ancestryPicks.sorcererFeat=name(c.ancestryPicks.sorcererFeat,'ancestryPicks');
    for(const k of ['asiFeat','tlFeat'])for(const [lv,n] of Object.entries(c[k]||{}))c[k][lv]=name(n,k);
    for(const v of Object.values(c.featSkills||{}))if(v?.feat)v.feat=name(v.feat,'featSkills');
    if (Object.keys(copied).length)c.beforeRevision21=Object.assign({},copied,c.beforeRevision21||{});
    if(pending.size)c.retrainFeats=[...pending];
    return c;
  }
  w.RitualTechniques={resolve,figures,progression,registerFigures,opening,migrate,tenShadowLimits};
})(window);
