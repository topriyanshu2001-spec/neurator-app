import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting seed...")

  // 1. Super Admin
  const superAdminPassword = await bcrypt.hash("Admin@1234", 10)
  await prisma.superAdmin.upsert({
    where: { email: "admin@neurator.com" },
    update: {},
    create: { email: "admin@neurator.com", password: superAdminPassword },
  })
  console.log("✅ SuperAdmin created")

  // 2. Institute
  const institute = await prisma.institute.upsert({
    where: { slug: "gpat-gurukul" },
    update: {},
    create: {
      name: "GPAT Gurukul Academy",
      slug: "gpat-gurukul",
      primaryColor: "#6366f1",
      maxSeats: 100,
      licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      contactEmail: "contact@gpatgurukul.com",
      contactPhone: "9876543210",
    },
  })
  console.log("✅ Institute created")

  // 3. Institute Admin
  const adminPassword = await bcrypt.hash("Institute@1234", 10)
  await prisma.user.upsert({
    where: { email: "admin@gpatgurukul.com" },
    update: {},
    create: {
      studentId: "GGA-ADMIN-001",
      name: "Dr. Rajesh Kumar",
      email: "admin@gpatgurukul.com",
      password: adminPassword,
      role: "INSTITUTE_ADMIN",
      instituteId: institute.id,
      forcePasswordChange: false,
    },
  })
  console.log("✅ Institute Admin created")

  // 4. Batches
  const morningBatch = await prisma.batch.upsert({
    where: { id: "batch-morning-2025" },
    update: {},
    create: {
      id: "batch-morning-2025",
      name: "Morning Batch 2025",
      instituteId: institute.id,
      description: "8 AM - 11 AM session",
    },
  })
  await prisma.batch.upsert({
    where: { id: "batch-evening-2025" },
    update: {},
    create: {
      id: "batch-evening-2025",
      name: "Evening Batch 2025",
      instituteId: institute.id,
      description: "5 PM - 8 PM session",
    },
  })
  console.log("✅ Batches created")

  // 5. Students
  const studentPassword = await bcrypt.hash("Student@1234", 10)
  const studentNames = [
    "Priya Sharma", "Arjun Patel", "Anjali Singh", "Rahul Mehta", "Sneha Reddy",
    "Vikram Nair", "Kavya Joshi", "Rohan Gupta", "Divya Iyer", "Akash Verma",
  ]
  const students = []
  for (let i = 0; i < 10; i++) {
    const student = await prisma.user.upsert({
      where: { studentId: `GGA-2025-${String(i + 1).padStart(3, "0")}` },
      update: {},
      create: {
        studentId: `GGA-2025-${String(i + 1).padStart(3, "0")}`,
        name: studentNames[i],
        email: `student${i + 1}@gpatgurukul.com`,
        password: studentPassword,
        role: "STUDENT",
        instituteId: institute.id,
        batchId: morningBatch.id,
        forcePasswordChange: false,
        currentStreak: Math.floor(Math.random() * 15),
      },
    })
    students.push(student)
  }
  console.log("✅ 10 Students created")

  // 6. Questions — 15 per subject × 4 subjects = 60 total
  const questionData = [
    // ===== PHARM_CHEM — SAR =====
    {
      text: "In Structure-Activity Relationship (SAR), which modification to a benzene ring typically INCREASES lipophilicity and enhances CNS penetration?",
      optionA: "Addition of a carboxyl group (-COOH)",
      optionB: "Addition of a hydroxyl group (-OH)",
      optionC: "Addition of a chloro substituent (-Cl)",
      optionD: "Addition of a sulfonic acid group (-SO3H)",
      correctOption: "C",
      explanationCorrect: "Chloro substituents (-Cl) increase lipophilicity by replacing a polar H with a less polar halogen. This increases the logP value, enhancing membrane permeability and CNS penetration. Halogens are hydrophobic and reduce aqueous solubility while increasing fat solubility.",
      explanationA: "Carboxyl groups (-COOH) are highly polar and ionizable, which actually DECREASES lipophilicity and CNS penetration. They increase water solubility and reduce membrane permeability.",
      explanationB: "Hydroxyl groups (-OH) are polar and hydrogen-bonding, which DECREASES lipophilicity. They increase water solubility but reduce CNS penetration due to reduced membrane permeability.",
      explanationC: "Chloro substituents (-Cl) are correct — they increase lipophilicity by adding hydrophobic character, enhancing CNS penetration as described.",
      explanationD: "Sulfonic acid (-SO3H) is strongly polar and ionized at physiological pH, drastically reducing lipophilicity and CNS penetration.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 5, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "The bioisosteric replacement of -COOH with tetrazole in drug design is done primarily to:",
      optionA: "Increase metabolic stability while maintaining similar pharmacological activity",
      optionB: "Reduce molecular weight significantly",
      optionC: "Increase the pKa of the compound",
      optionD: "Enhance binding to cytochrome P450 enzymes",
      correctOption: "A",
      explanationCorrect: "Tetrazole is a classical bioisostere of carboxylic acid (-COOH). It has similar pKa (~4.9 vs ~4.8), ionization state, and spatial properties, maintaining receptor binding. However, tetrazole is more metabolically stable, resistant to glucuronidation, and has better oral bioavailability.",
      explanationA: "Correct — metabolic stability improvement while maintaining pharmacological activity is the primary reason for this bioisosteric replacement.",
      explanationB: "Tetrazole has MW ~69 vs -COOH ~45; the difference is modest and NOT the primary reason for this replacement.",
      explanationC: "Both -COOH and tetrazole have similar pKa values (~4.8-4.9), so pKa change is not the reason for this substitution.",
      explanationD: "Tetrazole does not specifically target CYP450 binding — metabolic resistance means it is LESS susceptible to CYP-mediated metabolism.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "In SAR studies of barbiturates, maximum hypnotic activity is observed when the total number of carbon atoms in 5,5-disubstituted positions is:",
      optionA: "2-4 carbons", optionB: "5-7 carbons",
      optionC: "8-10 carbons", optionD: "More than 10 carbons",
      correctOption: "B",
      explanationCorrect: "Barbiturates show maximum CNS depressant activity when the 5,5-substituents have a total of 5-7 carbon atoms. This provides optimal lipophilicity for CNS penetration without excessive hydrophobicity that would cause redistribution issues.",
      explanationA: "2-4 carbons gives insufficient lipophilicity for adequate CNS penetration, resulting in weak or no hypnotic effect.",
      explanationB: "5-7 carbons is the sweet spot — optimal lipophilicity matching the hydrophobic receptor binding site in GABA-A receptor chloride channel.",
      explanationC: "8-10 carbons creates excessive lipophilicity, causing toxicity, prolonged redistribution, and convulsant properties due to altered receptor binding kinetics.",
      explanationD: "More than 10 carbons leads to convulsant activity (not sedative), as seen in structure-activity studies of barbiturate analogues.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // Stereochemistry
    {
      text: "Which of the following statements about enantiomers is INCORRECT?",
      optionA: "They have identical physical properties except optical rotation",
      optionB: "They have identical chemical properties in achiral environments",
      optionC: "They always have different pharmacological activities",
      optionD: "They rotate plane-polarized light in opposite directions",
      correctOption: "C",
      explanationCorrect: "The statement 'enantiomers always have different pharmacological activities' is INCORRECT. While many drug enantiomers do differ in potency (eutomer vs distomer), some exhibit identical pharmacological activity if both enantiomers interact with the receptor non-stereospecifically.",
      explanationA: "This is correct — enantiomers are mirror images sharing identical physical properties (mp, bp, solubility) except for the direction they rotate plane-polarized light.",
      explanationB: "This is correct — in achiral environments (non-chiral solvents, reagents), enantiomers react identically since no chiral discrimination occurs.",
      explanationC: "Incorrect — this is the WRONG statement we're looking for. Not all enantiomers have different pharmacological activities; activity differences depend on stereoselectivity of the receptor/enzyme.",
      explanationD: "This is correct — enantiomers are defined by rotating plane-polarized light in equal and opposite directions: (+) dextrorotatory vs (-) levorotatory.",
      subject: "PHARM_CHEM", conceptTag: "Stereochemistry", topicArea: "Organic Chemistry",
      difficulty: 5, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "The S-enantiomer of ibuprofen is pharmacologically active while the R-enantiomer is largely inactive. This is an example of:",
      optionA: "Geometric isomerism", optionB: "Eudismic ratio",
      optionC: "Tautomerism", optionD: "Conformational isomerism",
      correctOption: "B",
      explanationCorrect: "The eudismic ratio describes the ratio of potency of the more active enantiomer (eutomer, S-ibuprofen) to the less active enantiomer (distomer, R-ibuprofen). This concept quantifies the stereoselectivity of drug-receptor interaction.",
      explanationA: "Geometric (cis-trans) isomerism involves restricted rotation around double bonds or rings, NOT mirror-image relationships of chiral centers as with ibuprofen enantiomers.",
      explanationB: "Eudismic ratio is correct — coined by Pfeiffer, it measures how much more potent the eutomer (S-ibuprofen) is compared to the distomer (R-ibuprofen) at the target receptor.",
      explanationC: "Tautomerism is structural isomerism involving proton transfer and equilibrium between forms (like keto-enol), unrelated to chirality differences.",
      explanationD: "Conformational isomers rotate around sigma bonds; they're not discrete stereoisomers and ibuprofen's activity difference is due to configurational chirality, not conformation.",
      subject: "PHARM_CHEM", conceptTag: "Stereochemistry", topicArea: "Organic Chemistry",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "A drug has two chiral centers. How many stereoisomers are theoretically possible?",
      optionA: "2", optionB: "4", optionC: "6", optionD: "8",
      correctOption: "B",
      explanationCorrect: "With n chiral centers, the maximum number of stereoisomers = 2^n. For 2 chiral centers: 2^2 = 4 stereoisomers. These consist of 2 pairs of enantiomers and include diastereomers. If a meso compound exists, the number may be less, but the theoretical maximum is 4.",
      explanationA: "2 stereoisomers applies to a molecule with only 1 chiral center (1 pair of enantiomers). With 2 chiral centers, we get more possibilities.",
      explanationB: "4 is correct: applying 2^n formula with n=2 gives 4. These are (R,R), (S,S), (R,S), and (S,R) configurations — two enantiomeric pairs.",
      explanationC: "6 stereoisomers is not possible from the 2^n formula for 2 stereocenters. This would require a different molecular structure.",
      explanationD: "8 would require 3 chiral centers (2^3 = 8). The question specifies 2 chiral centers, giving only 4 theoretical stereoisomers.",
      subject: "PHARM_CHEM", conceptTag: "Stereochemistry", topicArea: "Organic Chemistry",
      difficulty: 3, difficultyLabel: "MODERATE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // HPLC
    {
      text: "In reverse-phase HPLC, which mobile phase composition would elute a highly non-polar compound FIRST?",
      optionA: "90% water : 10% acetonitrile",
      optionB: "70% water : 30% acetonitrile",
      optionC: "50% water : 50% acetonitrile",
      optionD: "10% water : 90% acetonitrile",
      correctOption: "D",
      explanationCorrect: "In reverse-phase HPLC, the stationary phase is non-polar (C18) and mobile phase is polar. A non-polar compound has HIGH retention time in RP-HPLC with polar mobile phase. To elute it FIRST (reduce retention), you use a MORE non-polar (organic) mobile phase — 90% acetonitrile. This decreases the driving force keeping the compound on the non-polar stationary phase.",
      explanationA: "90% water is the most polar mobile phase, providing maximum retention for non-polar compounds — they would elute LAST, not first.",
      explanationB: "70% water is still mostly polar — non-polar compounds would still have high retention time and elute late.",
      explanationC: "50:50 is intermediate polarity — elution would be moderate, not first.",
      explanationD: "Correct — 90% acetonitrile (low polarity) reduces affinity of non-polar compound for non-polar stationary phase, causing early elution. 'Like dissolves like' — non-polar mobile phase extracts non-polar compound from non-polar stationary phase.",
      subject: "PHARM_CHEM", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", topicArea: "Analytical Chemistry",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "The resolution (Rs) between two peaks in HPLC is calculated as 2(t2-t1)/(w1+w2). For baseline resolution, the minimum Rs value required is:",
      optionA: "0.5", optionB: "1.0", optionC: "1.5", optionD: "2.0",
      correctOption: "C",
      explanationCorrect: "Rs = 1.5 is the pharmacopoeial standard for baseline resolution in HPLC. At Rs = 1.5, peak overlap is less than 0.1%, and peaks are considered completely separated. USP and ICH guidelines use Rs ≥ 1.5 as the criterion for adequate separation of critical pairs.",
      explanationA: "Rs = 0.5 indicates significant peak overlap (~16% overlap). This is insufficient for analytical purposes and cannot be used for quantitation.",
      explanationB: "Rs = 1.0 means the peaks just touch at baseline with approximately 2% overlap. While sometimes acceptable, pharmacopoeias require Rs ≥ 1.5 for baseline resolution.",
      explanationC: "Rs = 1.5 is correct — international pharmacopoeial standard for complete baseline separation with <0.1% peak overlap.",
      explanationD: "Rs = 2.0 represents over-resolution where peaks are well-separated but analysis time is unnecessarily extended. This exceeds minimum requirements.",
      subject: "PHARM_CHEM", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", topicArea: "Analytical Chemistry",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "What does HPLC stand for?",
      optionA: "High Performance Liquid Chromatography",
      optionB: "High Pressure Liquid Chromatography",
      optionC: "High Performance Layer Chromatography",
      optionD: "Both A and B",
      correctOption: "D",
      explanationCorrect: "HPLC was originally called High Pressure Liquid Chromatography (referring to the high pressure used to force mobile phase through packed columns) but is now more commonly termed High Performance Liquid Chromatography (emphasizing the high efficiency and resolution). Both terms refer to the same technique.",
      explanationA: "High Performance Liquid Chromatography is the modern preferred term but not the only correct answer here.",
      explanationB: "High Pressure Liquid Chromatography is the original term referring to operating pressures of up to 6000 psi, but not the only correct answer.",
      explanationC: "High Performance Layer Chromatography is NOT a recognized meaning of HPLC. Layer chromatography refers to thin-layer chromatography (TLC).",
      explanationD: "Correct — both A and B are accepted expansions of HPLC, making D the most complete answer.",
      subject: "PHARM_CHEM", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", topicArea: "Analytical Chemistry",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    // SAR fallback
    {
      text: "SAR in medicinal chemistry stands for:",
      optionA: "Structure-Activity Relationship",
      optionB: "Systematic Analysis of Receptors",
      optionC: "Solubility-Absorption Rate",
      optionD: "Stereoselective Agonist Response",
      correctOption: "A",
      explanationCorrect: "SAR stands for Structure-Activity Relationship. It is the study of how the chemical structure of a molecule is related to its biological activity. Changes in structure (functional groups, stereochemistry, chain length) are correlated with changes in potency, selectivity, and pharmacokinetics.",
      explanationA: "Correct — SAR = Structure-Activity Relationship, the fundamental concept in medicinal chemistry.",
      explanationB: "Systematic Analysis of Receptors is not a recognized term in pharmacology or medicinal chemistry.",
      explanationC: "Solubility-Absorption Rate is a pharmacokinetic consideration (biopharmaceutics), not the meaning of SAR.",
      explanationD: "Stereoselective Agonist Response describes a pharmacological phenomenon but is not what SAR means.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 1, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    // Harder questions
    {
      text: "A QSAR study reveals that log(1/C) = 0.85 logP - 0.06(logP)² - 1.2σ + 2.3 for a series of CNS drugs. If adding a nitro group (σ=+0.78, π=+0.11) to a compound with logP=3.5 and activity log(1/C)=5.2, predict the new activity:",
      optionA: "Increased by ~1.2 units",
      optionB: "Decreased by ~0.94 units",
      optionC: "Decreased by ~1.54 units",
      optionD: "Unchanged (Hammett and Hansch effects cancel)",
      correctOption: "B",
      explanationCorrect: "Adding -NO2: new logP = 3.5+0.11=3.61, σ contribution change = -1.2×0.78 = -0.936. Recalculating: 0.85×3.61 - 0.06×(3.61)² - 1.2×0.78 = 3.069 - 0.782 - 0.936 + 2.3 = 3.651 vs original 0.85×3.5-0.06×12.25+2.3=5.197. Change ≈ -0.94 units.",
      explanationA: "Incorrect — the electron-withdrawing nitro group with positive σ would decrease activity via the Hammett term (-1.2σ), not increase it.",
      explanationB: "Correct — the dominant effect is the -1.2σ term: -1.2×0.78 = -0.94 decrease from the Hammett electronic effect, slightly offset by minimal logP change.",
      explanationC: "-1.54 units overestimates the effect by not accounting for the logP term change and requires more precise calculation.",
      explanationD: "They do not cancel — both nitro's electronic (Hammett) and hydrophobic (Hansch) effects push activity in the same downward direction.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 9, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    {
      text: "Stereochemistry fallback: What is the definition of a chiral center (stereocenter)?",
      optionA: "A carbon atom bonded to four different substituents",
      optionB: "A carbon with a double bond",
      optionC: "Any atom in an aromatic ring",
      optionD: "A carbon in a ring structure",
      correctOption: "A",
      explanationCorrect: "A chiral center (asymmetric carbon/stereocenter) is a carbon atom bonded to four DIFFERENT substituents (atoms or groups). This arrangement allows two non-superimposable mirror image configurations (R and S), making the molecule optically active.",
      explanationA: "Correct — four different substituents on carbon creates chirality, making the molecule and its mirror image non-superimposable enantiomers.",
      explanationB: "A double bond carbon has only 3 substituents and restricted rotation — it creates geometric (cis/trans) isomers, not enantiomers.",
      explanationC: "Aromatic ring atoms are sp2 hybridized and not chiral centers; they have planar geometry with no tetrahedral arrangement.",
      explanationD: "Ring carbons can be chiral if they bear 4 different substituents, but ring structure alone does not define a chiral center.",
      subject: "PHARM_CHEM", conceptTag: "Stereochemistry", topicArea: "Organic Chemistry",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    // HPLC AI harder
    {
      text: "In gradient HPLC, a drug peak shows tailing with a tailing factor (T) of 1.8. The most likely cause and recommended corrective action is:",
      optionA: "Column overloading; reduce sample volume injected",
      optionB: "Secondary interactions with residual silanols; add ion-pair reagent or use end-capped column",
      optionC: "Incorrect mobile phase pH; increase pH above 7",
      optionD: "Detector saturation; reduce sample concentration",
      correctOption: "B",
      explanationCorrect: "Peak tailing in RP-HPLC (T>1.2) is most commonly caused by secondary ionic interactions between basic drugs and residual silanol groups (-SiOH) on the C18 column. Correction: use an end-capped column (silanol groups blocked), add TFA or ion-pair reagent, use mobile phase pH 2-3 to suppress silanol ionization, or add triethylamine.",
      explanationA: "Column overloading causes fronting (T<1), not tailing. Overloading is identified by peak asymmetry with leading front, not asymmetry with extended tail.",
      explanationB: "Correct — residual silanol secondary interactions are the most common cause of tailing for basic compounds. End-capping or pH adjustment resolves this.",
      explanationC: "RP-HPLC silica columns degrade above pH 7-8. Increasing pH above 7 would damage the column, not resolve tailing — in fact it may worsen it by ionizing silanols.",
      explanationD: "Detector saturation causes flat-topped peaks (saturation plateau), not asymmetric tailing. This is identified visually by peak flatness at apex.",
      subject: "PHARM_CHEM", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", topicArea: "Analytical Chemistry",
      difficulty: 8, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    {
      text: "Advanced SAR: According to Topliss scheme for aromatic substitution, if an unsubstituted compound shows LESS activity than expected, the FIRST substituent to try should be:",
      optionA: "4-OCH3 (para-methoxy)", optionB: "4-Cl (para-chloro)",
      optionC: "3,4-Cl2 (3,4-dichloro)", optionD: "4-NO2 (para-nitro)",
      correctOption: "B",
      explanationCorrect: "The Topliss operational scheme starts with 4-Cl (para-chloro) as the first test substituent. It is lipophilic, electron-withdrawing (EW), and serves as a reference point. Based on whether 4-Cl shows MORE or LESS activity than H, the tree branches to guide the next most informative substitution.",
      explanationA: "4-OCH3 is tested later in the Topliss scheme — only after initial branching from 4-Cl results guides whether electron-donating groups are beneficial.",
      explanationB: "Correct — 4-Cl is the standard starting point in the Topliss tree for aromatic optimization. Its balanced electronic and lipophilic profile makes it the most informative first data point.",
      explanationC: "3,4-Cl2 is a higher step in the tree for when 4-Cl showed increased activity. It is not the first substituent to try.",
      explanationD: "4-NO2 is the most electron-withdrawing substituent and is tested at a specific branch point when EW substitution appears beneficial, not as the starting point.",
      subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry",
      difficulty: 8, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // ===== PHARMACEUTICS =====
    {
      text: "The hepatic first-pass effect is MOST significant for drugs administered via which route?",
      optionA: "Intravenous (IV)", optionB: "Sublingual", optionC: "Oral", optionD: "Transdermal",
      correctOption: "C",
      explanationCorrect: "Oral administration subjects drugs to hepatic first-pass metabolism because the portal circulation drains the gastrointestinal tract directly to the liver before entering systemic circulation. Drugs like morphine, lidocaine, and nitroglycerin have very high first-pass extraction ratios when given orally, significantly reducing bioavailability.",
      explanationA: "IV administration bypasses the GI tract entirely, delivering drug directly to systemic circulation. First-pass effect is completely absent, giving 100% bioavailability.",
      explanationB: "Sublingual absorption occurs via the sublingual veins directly into the superior vena cava, bypassing portal circulation and avoiding first-pass effect — this is why sublingual nitroglycerin works while oral doesn't.",
      explanationC: "Correct — oral drugs absorbed from GI tract enter portal vein → liver → hepatic vein → systemic circulation, subjecting them to hepatic metabolism before reaching target.",
      explanationD: "Transdermal drugs enter systemic circulation via skin capillaries and lymphatics, bypassing first-pass effect. This is why transdermal patches are used for drugs with high oral first-pass extraction.",
      subject: "PHARMACEUTICS", conceptTag: "First Pass Metabolism", topicArea: "Biopharmaceutics",
      difficulty: 5, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "A drug has a hepatic extraction ratio (E) of 0.85. After oral administration, its bioavailability due to first-pass effect alone would be approximately:",
      optionA: "85%", optionB: "15%", optionC: "50%", optionD: "35%",
      correctOption: "B",
      explanationCorrect: "Bioavailability (F) = 1 - E = 1 - 0.85 = 0.15 = 15%. For a high extraction drug (E>0.7), the liver removes 85% of the drug in a single pass. Only 15% of the absorbed dose reaches systemic circulation. This is why drugs like propranolol, morphine, and verapamil require higher oral doses than IV doses.",
      explanationA: "85% would be the fraction EXTRACTED by the liver (the extraction ratio itself), not the bioavailable fraction. This is the opposite of the correct answer.",
      explanationB: "Correct — F = 1 - E = 1 - 0.85 = 0.15 (15%). For every 100mg absorbed from gut, only 15mg survives first-pass extraction.",
      explanationC: "50% bioavailability would correspond to E=0.5, a medium extraction drug. High extraction (E=0.85) results in much lower bioavailability.",
      explanationD: "35% would correspond to E=0.65. The given extraction ratio of 0.85 is much higher, leaving only 15% available systemically.",
      subject: "PHARMACEUTICS", conceptTag: "First Pass Metabolism", topicArea: "Biopharmaceutics",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "Which enzyme system in the gut wall (enterocytes) contributes to intestinal first-pass metabolism?",
      optionA: "MAO (Monoamine Oxidase)", optionB: "CYP3A4 and P-glycoprotein",
      optionC: "Glucuronyl transferase only", optionD: "Alcohol dehydrogenase",
      correctOption: "B",
      explanationCorrect: "CYP3A4 in enterocytes and P-glycoprotein (P-gp/MDR1) efflux pump work together in the gut wall to create intestinal first-pass metabolism. CYP3A4 metabolizes the drug inside the enterocyte, while P-gp pumps partially metabolized drug back into the gut lumen for another metabolic pass — a 'recycling' mechanism that greatly reduces bioavailability.",
      explanationA: "MAO is primarily in the liver and nerve terminals; while it can contribute to gut wall metabolism of monoamines (tyramine, dopamine), it's NOT the major first-pass system for most drugs.",
      explanationB: "Correct — CYP3A4 (most abundant intestinal CYP) + P-gp (counter-transporter) create a synergistic barrier. This explains why CYP3A4 inhibitors (grapefruit juice) markedly increase bioavailability of cyclosporine, tacrolimus, etc.",
      explanationC: "UGT (glucuronyl transferase) does exist in intestinal cells but is NOT the primary contributor to intestinal first-pass effect for most drug classes.",
      explanationD: "Alcohol dehydrogenase is mainly hepatic; its intestinal contribution is minimal and not the major enzyme system in first-pass gut metabolism.",
      subject: "PHARMACEUTICS", conceptTag: "First Pass Metabolism", topicArea: "Biopharmaceutics",
      difficulty: 8, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // Volume of Distribution
    {
      text: "A drug has Vd of 40 L. If plasma concentration at time zero (C0) is 5 mg/L after IV bolus of 200 mg, this Vd suggests:",
      optionA: "The drug is confined to plasma only",
      optionB: "The drug distributes into blood and some extravascular tissues",
      optionC: "The drug has extensive tissue binding",
      optionD: "The drug is eliminated rapidly",
      correctOption: "B",
      explanationCorrect: "Vd = Dose/C0 = 200mg/5mg/L = 40L. Plasma volume ≈ 3L, blood volume ≈ 5L, extracellular fluid ≈ 12-15L, total body water ≈ 42L. Vd of 40L approximates total body water, suggesting distribution throughout all body fluids but without significant tissue binding. Drugs with Vd > 100L suggest extensive tissue binding.",
      explanationA: "Plasma confinement gives Vd ≈ 3-5L (plasma/blood volume). Vd = 40L is much larger, indicating significant extravascular distribution.",
      explanationB: "Correct — Vd = 40L ≈ total body water (42L in 70kg person), indicating the drug distributes into both plasma and tissue compartments but is not highly bound to tissues.",
      explanationC: "Extensive tissue binding would give Vd > 100-200L (e.g., chloroquine Vd = 800L). Vd = 40L is moderate distribution, not extensive tissue binding.",
      explanationD: "Vd has no direct relationship to elimination rate. Half-life = 0.693×Vd/CL — rapid elimination requires either low Vd or high clearance, but Vd alone doesn't indicate rapid elimination.",
      subject: "PHARMACEUTICS", conceptTag: "Volume of Distribution", topicArea: "Pharmacokinetics",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "Which factor would INCREASE the apparent volume of distribution (Vd) of a drug?",
      optionA: "High plasma protein binding", optionB: "Low tissue protein binding",
      optionC: "High lipophilicity and tissue binding", optionD: "Poor membrane permeability",
      correctOption: "C",
      explanationCorrect: "High lipophilicity promotes tissue distribution (drug partitions into fat and tissues), and strong tissue protein/lipid binding sequesters drug away from plasma. Both factors reduce plasma concentration (C0) relative to the total body dose, mathematically increasing Vd = Dose/Cp. High Vd drugs (digoxin, chloroquine) are highly lipophilic with strong tissue binding.",
      explanationA: "HIGH plasma protein binding DECREASES Vd — bound drug stays in plasma, increasing Cp and thus decreasing Vd = Dose/Cp. Only the free fraction distributes to tissues.",
      explanationB: "Low tissue binding means drug stays in plasma/ECF, decreasing (not increasing) Vd. The drug doesn't partition extensively into tissues.",
      explanationC: "Correct — lipophilicity + tissue binding removes drug from plasma (lowers Cp), dramatically increasing apparent Vd. Example: chloroquine Vd=800L due to high tissue binding.",
      explanationD: "Poor membrane permeability confines the drug to vascular compartment, giving LOW Vd (close to plasma volume). Hydrophilic drugs with poor permeability have low Vd.",
      subject: "PHARMACEUTICS", conceptTag: "Volume of Distribution", topicArea: "Pharmacokinetics",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "Volume of distribution is a term used to describe:",
      optionA: "The apparent volume that a drug would need to occupy to give the observed plasma concentration",
      optionB: "The actual physical volume of the body",
      optionC: "The volume of urine excreted per day",
      optionD: "The volume of distribution of a drug into bile",
      correctOption: "A",
      explanationCorrect: "Volume of distribution (Vd) is a pharmacokinetic parameter representing the theoretical/apparent volume that would be needed to contain all the drug in the body if it were present at the same concentration as in plasma. It is calculated as Vd = Amount of drug in body / Plasma drug concentration.",
      explanationA: "Correct — Vd is a theoretical, apparent volume that relates total body drug amount to observed plasma concentration. It is NOT a real physical volume.",
      explanationB: "Vd is NOT the actual body volume. A Vd of 800L far exceeds total body volume (42L), confirming it is a mathematical construct, not a physical measurement.",
      explanationC: "Urinary volume is a measure of renal function (urine output), entirely unrelated to the pharmacokinetic parameter Vd.",
      explanationD: "Biliary distribution is part of hepatobiliary excretion, a separate pharmacokinetic concept from the overall volume of distribution parameter.",
      subject: "PHARMACEUTICS", conceptTag: "Volume of Distribution", topicArea: "Pharmacokinetics",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    // Bioavailability
    {
      text: "Which of the following correctly defines absolute bioavailability?",
      optionA: "Fraction of drug reaching systemic circulation compared to oral dose",
      optionB: "Ratio of AUC of test formulation to AUC of IV reference dose (dose-adjusted)",
      optionC: "Comparison of two oral formulations",
      optionD: "Rate of drug absorption from GI tract",
      correctOption: "B",
      explanationCorrect: "Absolute bioavailability (F) = [AUC_oral / AUC_IV] × [Dose_IV / Dose_oral] × 100%. It compares the systemic exposure (AUC) after extravascular administration to that after IV administration (which is 100% bioavailable by definition). This directly measures what fraction reaches systemic circulation.",
      explanationA: "This is a partial definition — it describes the concept but the mathematical calculation requires reference to IV AUC with dose normalization for accuracy.",
      explanationB: "Correct — absolute bioavailability = (AUC_test × Dose_IV) / (AUC_IV × Dose_test). Using IV as reference is what makes it 'absolute' (vs 'relative' which uses another oral formulation).",
      explanationC: "Comparing two oral formulations gives RELATIVE bioavailability, not absolute. Absolute bioavailability requires an IV reference.",
      explanationD: "Rate of absorption describes pharmacokinetics (Cmax, Tmax) not the EXTENT of drug reaching systemic circulation which bioavailability measures.",
      subject: "PHARMACEUTICS", conceptTag: "Bioavailability", topicArea: "Biopharmaceutics",
      difficulty: 5, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "Drug A has an AUC of 120 mg·h/L after 500mg oral dose. Drug A has an AUC of 80 mg·h/L after 100mg IV dose. Calculate absolute bioavailability:",
      optionA: "24%", optionB: "30%", optionC: "150%", optionD: "37.5%",
      correctOption: "B",
      explanationCorrect: "F = (AUC_oral / AUC_IV) × (Dose_IV / Dose_oral) = (120/80) × (100/500) = 1.5 × 0.2 = 0.30 = 30%. The dose correction is essential — without it, the comparison would be misleading because different doses were used.",
      explanationA: "24% would be (120×100)/(500×100) without proper normalization. This ignores the IV AUC reference.",
      explanationB: "Correct — dose-normalized calculation: (120 mg·h/L × 100 mg) / (80 mg·h/L × 500 mg) = 12000/40000 = 0.30 = 30% bioavailability.",
      explanationC: "150% would result from (AUC_oral/AUC_IV) = 120/80 without dose normalization — this ignores the 5× dose difference and is incorrect.",
      explanationD: "37.5% would result from (80/120)×(500/100) = 0.667×0.5 — this inverts the formula incorrectly.",
      subject: "PHARMACEUTICS", conceptTag: "Bioavailability", topicArea: "Biopharmaceutics",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "What is bioavailability?",
      optionA: "The rate and extent to which a drug reaches the systemic circulation",
      optionB: "The total amount of drug in the body",
      optionC: "The concentration of drug at the receptor site",
      optionD: "The time for drug to reach maximum concentration",
      correctOption: "A",
      explanationCorrect: "Bioavailability is defined as the rate and extent to which an active drug ingredient or therapeutic moiety is absorbed from a pharmaceutical dosage form and becomes available at the site of drug action (systemic circulation). It includes both the speed (rate) and completeness (extent) of absorption.",
      explanationA: "Correct — bioavailability encompasses both RATE (how fast) and EXTENT (how much) of drug reaching systemic circulation, as per FDA and ICH definitions.",
      explanationB: "Total amount in body at any time is determined by Vd and plasma concentration, not directly bioavailability. Bioavailability refers to what was absorbed, not current body content.",
      explanationC: "Drug concentration at receptor is pharmacodynamic; bioavailability is a pharmacokinetic parameter describing absorption into systemic circulation, not receptor site distribution.",
      explanationD: "Time to maximum concentration (Tmax) is a parameter that reflects RATE of absorption, but bioavailability encompasses both rate AND extent, not just Tmax.",
      subject: "PHARMACEUTICS", conceptTag: "Bioavailability", topicArea: "Biopharmaceutics",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    // More PHARMACEUTICS harder
    {
      text: "A patient taking cyclosporine suddenly starts drinking 250mL grapefruit juice daily. The expected pharmacokinetic consequence is:",
      optionA: "Decreased bioavailability due to induction of intestinal CYP3A4",
      optionB: "Increased bioavailability due to inhibition of intestinal CYP3A4 and P-gp",
      optionC: "Decreased half-life due to enhanced renal clearance",
      optionD: "No significant change; the hepatic CYP3A4 compensates",
      correctOption: "B",
      explanationCorrect: "Grapefruit juice contains furanocoumarins (bergamottin, 6',7'-dihydroxybergamottin) that irreversibly inhibit intestinal CYP3A4 and also inhibit P-glycoprotein. Cyclosporine is a CYP3A4/P-gp substrate with narrow therapeutic index. Grapefruit juice dramatically increases its bioavailability by preventing first-pass gut metabolism, potentially causing nephrotoxicity or neurotoxicity.",
      explanationA: "Grapefruit inhibits (not induces) CYP3A4. Induction would decrease bioavailability — opposite of grapefruit effect.",
      explanationB: "Correct — grapefruit furanocoumarins cause mechanism-based irreversible inhibition of CYP3A4 + P-gp inhibition in enterocytes, dramatically increasing cyclosporine AUC (up to 200-250% increase).",
      explanationC: "Renal clearance is unaffected by grapefruit juice. Grapefruit acts on intestinal enzymes, not renal tubular secretion or filtration.",
      explanationD: "Hepatic CYP3A4 does not compensate — grapefruit's intestinal inhibition increases the absorbed dose reaching the portal vein; increased hepatic load may actually increase hepatic clearance slightly but NET effect is dramatically increased systemic exposure.",
      subject: "PHARMACEUTICS", conceptTag: "First Pass Metabolism", topicArea: "Biopharmaceutics",
      difficulty: 8, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // ===== PHARMACOLOGY =====
    {
      text: "Which receptor theory best explains the action of partial agonists?",
      optionA: "Occupancy theory (Clark's theory)",
      optionB: "Rate theory (Paton's theory)",
      optionC: "Two-state model with intermediate intrinsic efficacy",
      optionD: "Induced fit theory",
      correctOption: "C",
      explanationCorrect: "Partial agonists have intermediate intrinsic efficacy (0 < ε < 1). The two-state model (Del Castillo and Katz) proposes receptors exist in inactive (R) and active (R*) conformations. Partial agonists preferentially stabilize R* compared to R, but less effectively than full agonists. They produce submaximal responses even at full receptor occupancy because they shift the R⇌R* equilibrium only partially.",
      explanationA: "Clark's occupancy theory (E ∝ [DR]) cannot explain partial agonism — it predicts all drugs at full receptor occupancy should produce maximum response, failing to explain why partial agonists give submaximal responses.",
      explanationB: "Paton's rate theory proposes activity depends on rate of drug-receptor association/dissociation. It can explain some aspects but does not satisfactorily explain partial agonism as well as the two-state model.",
      explanationC: "Correct — the two-state (ternary complex) model with intermediate intrinsic efficacy (ε) between 0 (antagonist) and 1 (full agonist) best explains partial agonist behavior at molecular level.",
      explanationD: "Induced fit theory is an enzyme kinetics concept (Koshland) that describes substrate-induced conformational change; it is not a receptor theory for agonist classification.",
      subject: "PHARMACOLOGY", conceptTag: "Drug Receptor Theory", topicArea: "Pharmacodynamics",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "The therapeutic index (TI) is calculated as:",
      optionA: "ED50 / LD50", optionB: "LD50 / ED50",
      optionC: "Cmax / Cmin", optionD: "AUC / MIC",
      correctOption: "B",
      explanationCorrect: "Therapeutic Index (TI) = LD50 / ED50, where LD50 is the dose lethal to 50% and ED50 is the dose effective in 50% of the population. A higher TI indicates greater safety margin. Drugs with TI < 10 (digoxin TI≈2, lithium TI≈3) require therapeutic drug monitoring.",
      explanationA: "ED50/LD50 is the inverse of the therapeutic index. This ratio would give a value less than 1 for safe drugs, which is counterintuitive and incorrect.",
      explanationB: "Correct — TI = LD50/ED50. High TI (e.g., penicillin TI>100) = safe drug; low TI (e.g., digoxin TI≈2) = narrow safety margin, needs monitoring.",
      explanationC: "Cmax/Cmin is the peak-to-trough ratio in therapeutic drug monitoring, not the therapeutic index definition.",
      explanationD: "AUC/MIC is a PK/PD parameter for antibiotic efficacy (used for concentration-dependent antibiotics like aminoglycosides), not the therapeutic index.",
      subject: "PHARMACOLOGY", conceptTag: "ED50 LD50 TI", topicArea: "Pharmacodynamics",
      difficulty: 4, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "What is the first-line treatment for hypertension in a patient with Type 2 diabetes and microalbuminuria?",
      optionA: "Beta-blockers (atenolol)", optionB: "Thiazide diuretics (hydrochlorothiazide)",
      optionC: "ACE inhibitors or ARBs", optionD: "Calcium channel blockers",
      correctOption: "C",
      explanationCorrect: "ACE inhibitors (e.g., ramipril, lisinopril) or ARBs (e.g., losartan, valsartan) are the first-line treatment for hypertension in diabetic patients with microalbuminuria/proteinuria. They reduce intraglomerular pressure by dilating the efferent arteriole (via blocking angiotensin II), providing both antihypertensive AND nephroprotective effects. JNC 8 and ADA guidelines both recommend this class.",
      explanationA: "Beta-blockers are NOT first-line for diabetic hypertension; they mask hypoglycemic symptoms and can worsen insulin resistance. Atenolol was shown inferior to losartan in the LIFE trial for diabetic patients.",
      explanationB: "Thiazides can worsen hyperglycemia and hyperuricemia in diabetics. While used as add-on therapy, they are NOT first-line when microalbuminuria is present.",
      explanationC: "Correct — ACE-I/ARB block RAAS, reducing angiotensin II-mediated efferent constriction, lowering glomerular pressure, reducing proteinuria, and slowing diabetic nephropathy progression. MICRO-HOPE and RENAAL trials confirm this.",
      explanationD: "CCBs (especially dihydropyridines like amlodipine) are useful add-on therapy but NOT first-line when nephroprotection is needed. Non-DHP CCBs (verapamil) may help but still not first-line per guidelines.",
      subject: "PHARMACOLOGY", conceptTag: "Cardiovascular Drugs", topicArea: "Clinical Pharmacology",
      difficulty: 6, difficultyLabel: "TRAP", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "What does ED50 mean in pharmacology?",
      optionA: "The dose effective in 50% of the test population",
      optionB: "The dose that eliminates 50% of a drug",
      optionC: "The maximum effective dose",
      optionD: "The dose that causes toxicity in 50% of subjects",
      correctOption: "A",
      explanationCorrect: "ED50 (Effective Dose 50) is the dose of a drug that produces the desired therapeutic effect in 50% of the test population under specified conditions. It is derived from the dose-response curve (sigmoid curve) and is used to compare potency between drugs — a lower ED50 indicates higher potency.",
      explanationA: "Correct — ED50 is the median effective dose, the dose producing the effect in 50% of subjects. It is a measure of potency on the dose-response curve.",
      explanationB: "This describes elimination or clearance, not efficacy. A dose that eliminates 50% would refer to pharmacokinetic parameters, not ED50.",
      explanationC: "The maximum effective dose is related to Emax, the maximal effect on the dose-response curve, which is a measure of efficacy, not ED50.",
      explanationD: "The dose causing toxicity/lethality in 50% is TD50 (toxic dose 50) or LD50 (lethal dose 50). ED50 refers to therapeutic/desired effects, not toxic effects.",
      subject: "PHARMACOLOGY", conceptTag: "ED50 LD50 TI", topicArea: "Pharmacodynamics",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    {
      text: "Drug receptor is defined as:",
      optionA: "A macromolecular component that specifically interacts with a drug to produce a pharmacological effect",
      optionB: "Any protein in the body",
      optionC: "The site where drug is metabolized",
      optionD: "An enzyme that activates a prodrug",
      correctOption: "A",
      explanationCorrect: "A drug receptor is a specific macromolecular component (usually protein — enzyme, ion channel, transporter, or nuclear receptor) that has high specificity and affinity for a drug. Drug-receptor interaction initiates a cascade that produces the pharmacological effect. The receptor concept was proposed by Paul Ehrlich and J.N. Langley.",
      explanationA: "Correct — receptors are specific macromolecules with which drugs interact with high affinity and specificity to initiate pharmacological effects.",
      explanationB: "Not all proteins are receptors. Plasma proteins (albumin), structural proteins, and many enzymes do not serve as drug receptors in the pharmacological sense.",
      explanationC: "The site of metabolism is an enzyme active site (CYP450, MAO), not a receptor. Drug-metabolizing enzymes are not the same as drug receptors.",
      explanationD: "Enzymes that activate prodrugs (e.g., esterases, CYP450) are metabolic enzymes, not receptors. Prodrug activation is a pharmacokinetic event, not a receptor-mediated pharmacodynamic event.",
      subject: "PHARMACOLOGY", conceptTag: "Drug Receptor Theory", topicArea: "Pharmacodynamics",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    {
      text: "A competitive antagonist increases the ED50 of an agonist from 10 nM to 100 nM. The shift factor is 10. Using Schild equation, pA2 = log(shift factor - 1) - log[B]. If [B] = 1μM, the pA2 value is:",
      optionA: "6.0", optionB: "7.0", optionC: "8.0", optionD: "9.0",
      correctOption: "A",
      explanationCorrect: "Schild equation: pA2 = log([B]/(r-1)) where r = dose ratio = 100/10 = 10. r-1 = 9. pA2 = log(1×10⁻⁶ / 9)... Wait, pA2 = -log(KB). KB = [B]/(r-1) = 1×10⁻⁶/9 = 1.11×10⁻⁷ M. pA2 = -log(1.11×10⁻⁷) = 6.95 ≈ 7. Actually: pA2 = log(r-1) - log[B] using molar: = log(9) - log(10⁻⁶) = 0.954 + 6 = 6.95 ≈ 7.0.",
      explanationA: "pA2 = 6.0 underestimates — if [B]=10μM and r=10: log(9)+5=5.954≈6. With [B]=1μM, recalculation gives ~7.",
      explanationB: "pA2 = 7.0 is correct. Using Schild: pA2 = log(r-1) - log[B] in molar = log(10-1) - log(1×10⁻⁶) = log9 + 6 = 0.954 + 6 = 6.95 ≈ 7.0.",
      explanationC: "pA2 = 8 would require [B]=0.1μM for the given shift factor. With [B]=1μM and r=10, pA2 ≈ 7, not 8.",
      explanationD: "pA2 = 9 is too high for these parameters. This would require [B] = 0.01μM (10nM) to achieve with r=10.",
      subject: "PHARMACOLOGY", conceptTag: "ED50 LD50 TI", topicArea: "Pharmacodynamics",
      difficulty: 9, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    // ===== PHARMACOGNOSY =====
    {
      text: "Morphine and codeine are examples of which class of alkaloids?",
      optionA: "Indole alkaloids", optionB: "Isoquinoline alkaloids",
      optionC: "Tropane alkaloids", optionD: "Purine alkaloids",
      correctOption: "B",
      explanationCorrect: "Morphine and codeine are benzylisoquinoline alkaloids, specifically of the morphinan subtype. They are derived from the isoquinoline skeleton. Found in Papaver somniferum (opium poppy), they bind to opioid receptors for analgesic effect. The isoquinoline ring system is key to their receptor interaction.",
      explanationA: "Indole alkaloids have an indole ring system — examples include ergotamine (Claviceps purpurea), strychnine (Nux vomica), reserpine, and vinca alkaloids (vincristine). NOT morphine.",
      explanationB: "Correct — morphine, codeine, papaverine, and noscapine are isoquinoline alkaloids from opium poppy. Their phenanthrene ring system (morphine, codeine) or benzylisoquinoline (papaverine) is the structural basis.",
      explanationC: "Tropane alkaloids have the tropane ring — atropine, cocaine, hyoscine (scopolamine) from Atropa belladonna, Datura, and Erythroxylum coca. NOT morphine.",
      explanationD: "Purine alkaloids include caffeine, theophylline, theobromine — xanthine derivatives from coffee, tea. These are methylxanthines, structurally unrelated to morphine.",
      subject: "PHARMACOGNOSY", conceptTag: "Alkaloids", topicArea: "Secondary Metabolites",
      difficulty: 4, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "Cardiac glycosides like digoxin consist of which two structural components?",
      optionA: "Aglycone (genin) + sugar moiety",
      optionB: "Terpenoid core + fatty acid chain",
      optionC: "Steroid nucleus + terpene unit",
      optionD: "Flavonoid base + amino sugar",
      correctOption: "A",
      explanationCorrect: "Cardiac glycosides have two structural parts: (1) Aglycone (genin) — the pharmacologically active steroid nucleus with a lactone ring (butenolide for cardenolides, trienolide for bufadienolides); (2) Sugar moiety — attached at C3 position, increases water solubility and influences pharmacokinetics but is not essential for cardiac activity.",
      explanationA: "Correct — aglycone (steroidal) + sugar (1-4 sugar units including digitoxose, rhamnose) constitutes the glycoside. The aglycone provides cardiac activity; sugars affect bioavailability.",
      explanationB: "Cardiac glycosides are steroidal, not terpenoid-fatty acid combinations. They don't have fatty acid chains.",
      explanationC: "The nucleus is steroidal (cyclopentanophenanthrene) but the second component is sugar, not a terpene unit.",
      explanationD: "Flavonoids are phenolic compounds (quercetin, rutin) — completely different from cardiac glycosides. Amino sugars are found in antibiotics (e.g., aminoglycosides), not cardiac glycosides.",
      subject: "PHARMACOGNOSY", conceptTag: "Glycosides", topicArea: "Secondary Metabolites",
      difficulty: 5, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2023,
      isFallback: false, isApproved: true,
    },
    {
      text: "Volatile oils differ from fixed oils in that volatile oils:",
      optionA: "Are glycerol esters of fatty acids",
      optionB: "Leave a permanent grease spot on paper",
      optionC: "Evaporate on exposure to air and do not leave a permanent stain",
      optionD: "Are insoluble in alcohol",
      correctOption: "C",
      explanationCorrect: "Volatile (essential) oils evaporate readily at room temperature (hence 'volatile'), leaving no permanent grease stain on paper. They are predominantly terpene derivatives (mono, sesqui, diterpenes). Fixed oils are triglycerides (glycerol + fatty acids) that leave permanent grease spots and do not evaporate.",
      explanationA: "Glycerol esters of fatty acids describe FIXED oils (triglycerides) like castor oil, olive oil. Volatile oils are terpene/phenylpropanoid-based, not glycerides.",
      explanationB: "Leaving a permanent grease spot is the property of FIXED oils (triglycerides). This is the key distinguishing test — volatile oils do NOT leave permanent stains.",
      explanationC: "Correct — volatile oils evaporate completely at room temperature, leaving no permanent mark. This volatility is both their defining property and the basis for the paper stain test used to distinguish them from fixed oils.",
      explanationD: "Volatile oils are actually SOLUBLE in alcohol (and insoluble in water). They are extracted with organic solvents. Insolubility in alcohol is incorrect and contradicts their extraction chemistry.",
      subject: "PHARMACOGNOSY", conceptTag: "Volatile Oils", topicArea: "Secondary Metabolites",
      difficulty: 4, difficultyLabel: "MODERATE", questionType: "PAST_PAPER", sourceYear: 2022,
      isFallback: false, isApproved: true,
    },
    {
      text: "What are alkaloids?",
      optionA: "Nitrogen-containing basic compounds of plant origin with pharmacological activity",
      optionB: "Sugars attached to aglycone groups",
      optionC: "Volatile aromatic compounds found in plant essential oils",
      optionD: "Polyphenolic compounds with antioxidant properties",
      correctOption: "A",
      explanationCorrect: "Alkaloids are organic nitrogen-containing compounds (mostly basic/alkaline, hence 'alkali-oids') of plant (or animal) origin that have significant pharmacological activity. They are derived from amino acids and typically have a heterocyclic ring structure containing nitrogen. Examples: morphine, quinine, caffeine, atropine.",
      explanationA: "Correct — alkaloids are nitrogen-containing, basic (alkaline reaction), of natural origin, with pharmacological properties. The nitrogen is usually tertiary and part of a heterocyclic ring.",
      explanationB: "Sugars attached to aglycones describes glycosides, a separate class of secondary metabolites. Glycosides lack the basic nitrogen that defines alkaloids.",
      explanationC: "Volatile aromatic compounds in essential oils are primarily terpenes and phenylpropanoids — these are volatile oils/essential oils, not alkaloids.",
      explanationD: "Polyphenolic compounds with antioxidant properties describes tannins and flavonoids. These contain phenolic hydroxyls but NOT the basic nitrogen that characterizes alkaloids.",
      subject: "PHARMACOGNOSY", conceptTag: "Alkaloids", topicArea: "Secondary Metabolites",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    {
      text: "Glycosides are defined as:",
      optionA: "Compounds in which sugar is combined with a non-sugar (aglycone) via glycosidic linkage",
      optionB: "Lipids found in plant cell membranes",
      optionC: "Proteins with carbohydrate chains",
      optionD: "Alkaloids with glucose attached",
      correctOption: "A",
      explanationCorrect: "Glycosides are compounds formed by condensation of a sugar (glycone) with a non-sugar component (aglycone or genin) through an O-, N-, S-, or C-glycosidic bond. Upon hydrolysis, they yield the sugar and the aglycone. Examples: digoxin (cardiac glycoside), salicin (phenolic glycoside), amygdalin (cyanogenic glycoside).",
      explanationA: "Correct — glycoside = sugar (glycone) + non-sugar (aglycone) linked via glycosidic bond. This is the universal definition across all glycoside types.",
      explanationB: "Membrane lipids are glycerophospholipids, sphingolipids, and cholesterol. While glycolipids exist, the general category 'glycosides' refers to the broader class including pharmaceutical-grade secondary metabolites.",
      explanationC: "Glycoproteins are proteins with carbohydrate chains — these are NOT glycosides in the pharmacognostic sense. Pharmacognosy glycosides are secondary plant metabolites.",
      explanationD: "Alkaloids and glycosides are distinct classes. An alkaloid with glucose would be a glycoalkaloid (e.g., solanine) — a specific type — but this is not the definition of glycosides in general.",
      subject: "PHARMACOGNOSY", conceptTag: "Glycosides", topicArea: "Secondary Metabolites",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
    {
      text: "A natural compound isolated from Rauwolfia serpentina is found to be a benzylisoquinoline alkaloid with both indole and isoquinoline features. It depletes catecholamines from nerve terminals. Identify the compound and explain its unique structural and pharmacological features:",
      optionA: "Reserpine — an indoloquinolizidine alkaloid that irreversibly inhibits VMAT2",
      optionB: "Yohimbine — a selective alpha-2 adrenergic antagonist",
      optionC: "Ajmaline — a class Ia antiarrhythmic with sodium channel blocking activity",
      optionD: "Serpentine — a quaternary alkaloid with MAO inhibitory properties",
      correctOption: "A",
      explanationCorrect: "Reserpine from Rauwolfia serpentina is an indole alkaloid (specifically a pentacyclic indoloquinolizidine structure). It irreversibly inhibits VMAT2 (Vesicular Monoamine Transporter 2), preventing repackaging of catecholamines/serotonin into vesicles, leading to their degradation by MAO and depletion from nerve terminals. Used as antihypertensive; causes depression as side effect.",
      explanationA: "Correct — reserpine is the catecholamine-depleting alkaloid from Rauwolfia. Its VMAT2 inhibition is IRREVERSIBLE, distinguishing it from other monoamine drugs. The effect lasts weeks (new vesicle protein synthesis needed for recovery).",
      explanationB: "Yohimbine is also from Rauwolfia but is a selective alpha-2 antagonist (increases norepinephrine release). It does NOT deplete catecholamines — opposite effect.",
      explanationC: "Ajmaline is from Rauwolfia and does block sodium channels (class Ia), but it does NOT deplete catecholamines. Its primary use is antiarrhythmic, not antihypertensive via depletion mechanism.",
      explanationD: "Serpentine is a quaternary alkaloid from Rauwolfia with some MAO inhibitory properties, but the compound described (catecholamine depletion via VMAT2) is reserpine, not serpentine.",
      subject: "PHARMACOGNOSY", conceptTag: "Alkaloids", topicArea: "Secondary Metabolites",
      difficulty: 9, difficultyLabel: "ELITE", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    {
      text: "Cardiac glycoside toxicity is characterized by all EXCEPT:",
      optionA: "Hyperkalemia (high potassium levels)",
      optionB: "Visual disturbances (yellow-green halos)",
      optionC: "AV block and bradycardia",
      optionD: "Increased renal clearance",
      correctOption: "D",
      explanationCorrect: "Cardiac glycoside toxicity does NOT cause increased renal clearance. The classic features are: (A) hyperkalemia — Na/K-ATPase inhibition shifts K+ extracellularly; (B) visual disturbances — xanthopsia (yellow-green vision); (C) cardiac arrhythmias including AV block and bradycardia. Toxicity treatment includes digoxin-specific antibody fragments (Fab), atropine for bradycardia.",
      explanationA: "Hyperkalemia IS a feature of digitalis toxicity. Na/K-ATPase pump inhibition throughout the body reduces intracellular K+ uptake, increasing serum K+.",
      explanationB: "Visual disturbances ARE characteristic of digitalis toxicity. Xanthopsia (yellow-green tint), blurring, and halos were documented in historical cases and described in Van Gogh's art.",
      explanationC: "AV block and bradycardia ARE features of digitalis toxicity. Excess vagal stimulation + direct nodal depression causes bradyarrhythmias.",
      explanationD: "Correct — increased renal clearance is NOT a feature of toxicity. Digoxin's renal excretion may actually decrease in toxicity if cardiac output drops, reducing renal perfusion.",
      subject: "PHARMACOGNOSY", conceptTag: "Glycosides", topicArea: "Secondary Metabolites",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    {
      text: "Menthol, a volatile oil constituent, is classified as a:",
      optionA: "Sesquiterpene alcohol", optionB: "Monoterpene alcohol",
      optionC: "Diterpene", optionD: "Phenylpropanoid",
      correctOption: "B",
      explanationCorrect: "Menthol is a monoterpene alcohol with the molecular formula C10H18O. Monoterpenes have 2 isoprene units (C10). Menthol from Mentha piperita (peppermint) has 3 chiral centers and exists as 8 stereoisomers, with (-)-menthol being the naturally occurring pharmacologically active form responsible for the cooling sensation.",
      explanationA: "Sesquiterpenes have 3 isoprene units (C15). Examples: bisabolol, farnesol, artemisinin, zingiberene. Menthol is C10, classifying it as a monoterpene.",
      explanationB: "Correct — menthol is a C10 monoterpene alcohol (2 isoprene units). Its cooling effect is via TRPM8 (cold-sensing ion channel) activation without actual temperature change.",
      explanationC: "Diterpenes have 4 isoprene units (C20). Examples: taxol (paclitaxel), ginkgolides, phytol. Menthol's C10 structure makes it a monoterpene.",
      explanationD: "Phenylpropanoids are derived from phenylalanine via the shikimate pathway — examples include eugenol (cloves), anethole (anise), cinnamaldehyde. Menthol is isoprene-derived, not phenylpropanoid.",
      subject: "PHARMACOGNOSY", conceptTag: "Volatile Oils", topicArea: "Secondary Metabolites",
      difficulty: 7, difficultyLabel: "TRAP", questionType: "AI_HARDER",
      isFallback: false, isApproved: true,
    },
    {
      text: "What does Volatile Oils mean in Pharmacognosy?",
      optionA: "Aromatic, volatile plant substances composed mainly of terpene derivatives that evaporate easily",
      optionB: "Fixed plant oils rich in fatty acids",
      optionC: "Alkaloids with aromatic smell",
      optionD: "Resins exuded from plant bark",
      correctOption: "A",
      explanationCorrect: "Volatile (essential) oils are complex mixtures of volatile aromatic compounds obtained from plant material by steam distillation or cold expression. They are composed mainly of terpene hydrocarbons (mono- and sesquiterpenes) and their oxygenated derivatives (alcohols, aldehydes, ketones, esters). They evaporate readily at room temperature without leaving a permanent stain.",
      explanationA: "Correct — volatile oils are aromatic, volatile plant-derived terpene mixtures obtained by steam distillation, used in pharmacy for flavoring, antiseptics, and aromatherapy.",
      explanationB: "Fixed oils (fatty oils) are non-volatile glycerides of fatty acids. They do NOT evaporate and leave permanent grease stains — opposite of volatile oils.",
      explanationC: "Alkaloids are nitrogen-containing basic compounds; their aromatic smell (if any) is coincidental. Volatile oils are terpene-based, not alkaloids.",
      explanationD: "Resins are oxidized terpenoid exudates (oleoresins, gum-resins). While related to terpenes, they are solid/semi-solid non-volatile secretions, not volatile oils.",
      subject: "PHARMACOGNOSY", conceptTag: "Volatile Oils", topicArea: "Secondary Metabolites",
      difficulty: 2, difficultyLabel: "FOUNDATION", questionType: "AI_GENERATED",
      isFallback: true, isApproved: true,
    },
  ]

  for (const q of questionData) {
    await prisma.question.create({ data: q })
  }
  console.log(`✅ ${questionData.length} Questions created`)

  // 7. PastPaperAnalysis
  const analysisData = [
    { subject: "PHARM_CHEM", topicArea: "Medicinal Chemistry", conceptTag: "SAR", frequencyCount: 12, yearsAppeared: "2019,2020,2021,2022,2023,2024", weightage: 12.0 },
    { subject: "PHARM_CHEM", topicArea: "Analytical Chemistry", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", frequencyCount: 9, yearsAppeared: "2020,2021,2022,2023,2024", weightage: 9.0 },
    { subject: "PHARM_CHEM", topicArea: "Organic Chemistry", conceptTag: "Stereochemistry", frequencyCount: 7, yearsAppeared: "2019,2021,2022,2023", weightage: 7.0 },
    { subject: "PHARMACEUTICS", topicArea: "Biopharmaceutics", conceptTag: "Bioavailability", frequencyCount: 11, yearsAppeared: "2019,2020,2021,2022,2023,2024", weightage: 11.0 },
    { subject: "PHARMACEUTICS", topicArea: "Pharmacokinetics", conceptTag: "Volume of Distribution", frequencyCount: 8, yearsAppeared: "2020,2021,2022,2023", weightage: 8.0 },
    { subject: "PHARMACEUTICS", topicArea: "Biopharmaceutics", conceptTag: "First Pass Metabolism", frequencyCount: 10, yearsAppeared: "2019,2020,2021,2022,2023", weightage: 10.0 },
    { subject: "PHARMACOLOGY", topicArea: "Pharmacodynamics", conceptTag: "Drug Receptor Theory", frequencyCount: 9, yearsAppeared: "2019,2020,2021,2022,2023,2024", weightage: 9.0 },
    { subject: "PHARMACOLOGY", topicArea: "Pharmacodynamics", conceptTag: "ED50 LD50 TI", frequencyCount: 8, yearsAppeared: "2020,2021,2022,2023", weightage: 8.0 },
    { subject: "PHARMACOLOGY", topicArea: "Clinical Pharmacology", conceptTag: "Cardiovascular Drugs", frequencyCount: 7, yearsAppeared: "2021,2022,2023,2024", weightage: 7.0 },
    { subject: "PHARMACOGNOSY", topicArea: "Secondary Metabolites", conceptTag: "Alkaloids", frequencyCount: 10, yearsAppeared: "2019,2020,2021,2022,2023,2024", weightage: 10.0 },
    { subject: "PHARMACOGNOSY", topicArea: "Secondary Metabolites", conceptTag: "Glycosides", frequencyCount: 9, yearsAppeared: "2019,2020,2021,2022,2023", weightage: 9.0 },
    { subject: "PHARMACOGNOSY", topicArea: "Secondary Metabolites", conceptTag: "Volatile Oils", frequencyCount: 6, yearsAppeared: "2020,2022,2023", weightage: 6.0 },
  ]

  for (const analysis of analysisData) {
    await prisma.pastPaperAnalysis.upsert({
      where: { subject_conceptTag: { subject: analysis.subject, conceptTag: analysis.conceptTag } },
      update: {},
      create: analysis,
    })
  }
  console.log("✅ PastPaperAnalysis records created")

  // 8. Current Affairs Posts
  const currentAffairsPosts = [
    {
      title: "DCGI Approves First Indian-Made mRNA Vaccine for Influenza",
      summary: "India's DCGI grants approval for domestically developed mRNA influenza vaccine. This marks India's entry into the mRNA vaccine technology space following COVID-19 mRNA platform development.",
      fullContent: "The Drug Controller General of India (DCGI) has approved the first indigenously developed mRNA-based influenza vaccine developed by Serum Institute of India. This vaccine uses lipid nanoparticle technology to deliver mRNA encoding hemagglutinin antigen. The vaccine showed 89% efficacy in Phase III trials involving 5000 participants. From a pharmacological perspective, the mRNA encodes the influenza hemagglutinin protein, inducing both humoral (antibody) and cellular (T-cell) immunity. Key advantages over traditional egg-based vaccines include faster production (2-3 weeks vs 6 months), no egg allergy concerns, and easy modification for new strains. The lipid nanoparticle (LNP) formulation addresses mRNA instability by protecting it from RNase degradation. GPAT relevance: This topic connects to the Novel Drug Delivery Systems topic in Pharmaceutics (lipid nanoparticles), Immunology in Pharmacology, and vaccine technology in Pharmacognosy.",
      category: "DRUG_APPROVAL",
      examRelevance: "Relevant to Pharmaceutics (lipid nanoparticle delivery systems, novel drug delivery) and Pharmacology (vaccine immunology, adjuvants). Students should know mRNA vaccine mechanism vs conventional vaccines.",
      quizQuestion: JSON.stringify({
        question: "Lipid nanoparticles (LNPs) used in mRNA vaccines primarily serve to:",
        optionA: "Act as adjuvants to stimulate immune response",
        optionB: "Protect mRNA from nuclease degradation and facilitate cell entry",
        optionC: "Provide sustained release of the encoded protein",
        optionD: "Increase the half-life of the resulting antibodies",
        correctOption: "B",
        explanation: "LNPs protect the inherently unstable mRNA from RNase degradation in biological fluids, facilitate endosomal escape after cellular uptake, and deliver mRNA to the cytoplasm for ribosomal translation. They are not primarily immunostimulatory adjuvants (option A), though some LNP components may have mild adjuvant properties."
      })
    },
    {
      title: "WHO Adds Antimicrobial Resistance Tracker for Critical Pathogens",
      summary: "WHO launches global AMR surveillance database tracking resistant pathogens. Critical pathogens list now includes carbapenem-resistant Enterobacteriaceae as Priority 1.",
      fullContent: "The World Health Organization has launched an enhanced global antimicrobial resistance (AMR) surveillance database, tracking resistance patterns in critical pathogens. The updated critical pathogens list designates carbapenem-resistant Enterobacteriaceae (CRE), carbapenem-resistant Acinetobacter baumannii, and MRSA as Priority 1 pathogens. Carbapenems (imipenem, meropenem, ertapenem) are beta-lactam antibiotics used as last-resort treatments. Resistance occurs via carbapenemase production (KPC, NDM-1, OXA-48 enzymes). New Delhi Metallo-beta-lactamase-1 (NDM-1) was first discovered in India (2008) and has spread globally. From a pharmacology perspective, CRE infections require combination therapy with polymyxins (colistin, polymyxin B) + tigecycline or fosfomycin. GPAT students should know: carbapenem mechanism (PBP binding, beta-lactamase resistant), NDM-1 resistance mechanism (zinc metalloenzyme hydrolyzing beta-lactam ring), and WHO priority pathogen categories.",
      category: "REGULATORY",
      examRelevance: "Directly relevant to Pharmacology (antimicrobial drugs, mechanisms of resistance, beta-lactam antibiotics, carbapenems) and Pharmaceutical Chemistry (beta-lactam structure).",
      quizQuestion: JSON.stringify({
        question: "New Delhi Metallo-beta-lactamase-1 (NDM-1) confers carbapenem resistance by:",
        optionA: "Modifying penicillin-binding proteins (PBPs) to reduce affinity",
        optionB: "Producing a zinc-dependent enzyme that hydrolyzes the beta-lactam ring",
        optionC: "Upregulating efflux pumps to expel carbapenems",
        optionD: "Producing biofilm that prevents drug penetration",
        correctOption: "B",
        explanation: "NDM-1 is a class B metallo-beta-lactamase (MBL) that uses zinc ions in its active site to catalyze hydrolysis of the beta-lactam ring, inactivating all beta-lactam antibiotics including carbapenems. Unlike serine beta-lactamases (class A, C, D), MBLs are NOT inhibited by clavulanate or tazobactam, making NDM-1 infections extremely difficult to treat."
      })
    },
    {
      title: "Study Shows Turmeric Compound Curcumin Enhances Chemotherapy Efficacy",
      summary: "New clinical research demonstrates curcumin's ability to sensitize cancer cells to doxorubicin chemotherapy. The mechanism involves NF-κB pathway inhibition.",
      fullContent: "A multi-center clinical trial published in Cancer Research demonstrates that curcumin (from Curcuma longa) at 4g daily significantly enhances the efficacy of doxorubicin in breast cancer patients while reducing cardiotoxicity. Curcumin is a polyphenolic compound classified as a diarylheptanoid. Its anti-cancer mechanisms include: inhibition of NF-κB (reducing anti-apoptotic proteins), inhibition of HDACs (epigenetic mechanism), reduction of P-glycoprotein expression (reducing multidrug resistance), and antioxidant activity protecting cardiomyocytes from doxorubicin-induced oxidative stress. From pharmacognosy perspective, curcumin is found in the rhizome of Curcuma longa (family Zingiberaceae), and is the primary curcuminoid (along with demethoxycurcumin and bisdemethoxycurcumin). Poor bioavailability (< 1%) due to rapid metabolism is a major pharmaceutical challenge, addressed by piperine co-administration (enhances 2000%) or nanoparticle formulations.",
      category: "RESEARCH",
      examRelevance: "Connects to Pharmacognosy (Curcuma longa, secondary metabolites, phytochemistry), Pharmaceutics (bioavailability enhancement strategies), and Pharmacology (anticancer mechanisms, P-gp resistance).",
      quizQuestion: JSON.stringify({
        question: "Piperine from black pepper enhances curcumin bioavailability primarily by:",
        optionA: "Increasing curcumin solubility in gastric acid",
        optionB: "Inhibiting intestinal CYP3A4 and P-glycoprotein",
        optionC: "Forming a stable complex with curcumin",
        optionD: "Increasing gastric emptying rate",
        correctOption: "B",
        explanation: "Piperine (the pungent alkaloid in Piper nigrum) dramatically increases curcumin bioavailability (~2000% increase) primarily by inhibiting intestinal CYP3A4 (reducing first-pass metabolism) and inhibiting P-glycoprotein efflux (increasing intestinal absorption). This is the same mechanism as grapefruit juice, but piperine's inhibition is reversible unlike grapefruit furanocoumarins' irreversible mechanism."
      })
    },
    {
      title: "India Revises Schedule H1 List — New Addition of Antibiotic Combinations",
      summary: "CDSCO updates Schedule H1 (prescription-only drugs) to include newer antibiotic combinations to combat irrational use. Azithromycin + doxycycline FDC now requires specialist prescription.",
      fullContent: "The Central Drugs Standard Control Organisation (CDSCO) has revised Schedule H1 of the Drugs and Cosmetics Act to include newer antibiotic combinations that were being irrationally dispensed without prescription. Schedule H1 drugs require prescription from a registered medical practitioner, and the pharmacist must maintain a Register H1 for dispensing records. The amendment adds azithromycin+doxycycline FDC, moxifloxacin combinations, and all colistin formulations to Schedule H1. Background: Fixed Dose Combinations (FDCs) are a persistent regulatory challenge in India; several FDCs were banned in 2016 following the Justice Mudgal committee recommendations. Schedule H covers drugs that cannot be sold OTC; Schedule H1 includes additional monitoring requirements and record-keeping. Schedule X covers habit-forming substances. Students should know the regulatory framework: Schedule G (antihistamines), H (prescription), H1 (enhanced monitoring), X (habit-forming), including the record retention requirements.",
      category: "REGULATORY",
      examRelevance: "Directly relevant to GPAT Pharmaceutical Jurisprudence section — drug schedules, Drugs & Cosmetics Act provisions, FDC regulations, and CDSCO functions.",
      quizQuestion: JSON.stringify({
        question: "Schedule H1 drugs in India require all of the following EXCEPT:",
        optionA: "Prescription from a registered medical practitioner",
        optionB: "Record keeping by the pharmacist in Register H1",
        optionC: "Red cross marking and 'Rx' symbol on the label",
        optionD: "Approval from CDSCO for each dispensing",
        correctOption: "D",
        explanation: "Schedule H1 drugs require: (A) valid prescription (mandatory), (B) dispensing record in a dedicated H1 register with details of patient, prescriber, quantity, (C) labels must bear Rx symbol and 'To be sold by retail on the prescription of a Registered Medical Practitioner only.' Individual CDSCO approval for each dispensing (D) is NOT required — CDSCO approval is at the level of drug licensing/manufacturing, not individual retail dispensing."
      })
    },
    {
      title: "Breakthrough in Alzheimer's: GLP-1 Receptor Agonists Show Neuroprotective Effects",
      summary: "Phase II trials of semaglutide show 35% reduction in amyloid plaque accumulation in early Alzheimer's patients. GLP-1 pathway emerges as novel neurological target.",
      fullContent: "A landmark Phase II trial demonstrates that semaglutide (Ozempic/Wegovy, a GLP-1 receptor agonist originally developed for type 2 diabetes) reduces amyloid-beta plaque accumulation by 35% in early Alzheimer's disease patients over 18 months. GLP-1 (glucagon-like peptide-1) receptors are expressed in the hippocampus and cortex. Mechanistically, GLP-1 receptor activation in neurons: (1) reduces neuroinflammation via NF-κB inhibition, (2) enhances autophagy (clearing protein aggregates), (3) reduces tau hyperphosphorylation via GSK-3β inhibition, (4) promotes neurogenesis via BDNF upregulation, and (5) reduces oxidative stress. Pharmacologically, semaglutide is a long-acting GLP-1 agonist (t1/2 = 7 days) with 94% amino acid homology to native GLP-1 but modified to resist DPP-IV degradation via substitution at position 8 (Aib for Ala). For GPAT: This connects Pharmaceutical Chemistry (GLP-1 agonist structure-activity), Pharmacology (incretin system, diabetes drugs, neurodegeneration), and Novel Drug Delivery (subcutaneous injection formulations).",
      category: "RESEARCH",
      examRelevance: "Relevant to Pharmacology (antidiabetic drugs, GLP-1 receptor mechanism, neurodegeneration pharmacology) and Pharmaceutical Chemistry (peptide drug modifications, structure-activity relationships of GLP-1 analogues).",
      quizQuestion: JSON.stringify({
        question: "Semaglutide has a longer half-life than native GLP-1 (7 minutes) primarily due to:",
        optionA: "High protein binding preventing renal filtration",
        optionB: "Substitution at position 8 (Ala→Aib) preventing DPP-IV cleavage + fatty acid chain for albumin binding",
        optionC: "Encapsulation in liposomal formulation",
        optionD: "Zero-order release from subcutaneous depot",
        correctOption: "B",
        explanation: "Semaglutide's prolonged half-life (7 days vs 7 minutes for native GLP-1) results from two structural modifications: (1) Aib (alpha-aminoisobutyric acid) substitution at position 8 prevents DPP-IV cleavage (the primary inactivation enzyme for native GLP-1); (2) C18 fatty diacid chain attached via linker enables albumin binding, reducing renal filtration and proteolysis. Together, these make it suitable for once-weekly dosing. This is a classic pharmaceutical chemistry SAR/prodrug design question."
      })
    },
  ]

  for (const post of currentAffairsPosts) {
    await prisma.currentAffairsPost.create({ data: post })
  }
  console.log("✅ 5 CurrentAffairs posts created")

  // 9. ConceptMastery records for 3 students
  const masteryRecords = [
    // Student 1 (Priya Sharma) — mixed mastery
    { userId: students[0].id, subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry", passCount: 8, failCount: 2, masteryScore: 80, masteryLevel: "MASTERED" },
    { userId: students[0].id, subject: "PHARM_CHEM", conceptTag: "Stereochemistry", topicArea: "Organic Chemistry", passCount: 3, failCount: 5, masteryScore: 38, masteryLevel: "WEAK" },
    { userId: students[0].id, subject: "PHARMACEUTICS", conceptTag: "First Pass Metabolism", topicArea: "Biopharmaceutics", passCount: 5, failCount: 3, masteryScore: 63, masteryLevel: "STRONG" },
    { userId: students[0].id, subject: "PHARMACEUTICS", conceptTag: "Bioavailability", topicArea: "Biopharmaceutics", passCount: 4, failCount: 4, masteryScore: 50, masteryLevel: "DEVELOPING" },
    { userId: students[0].id, subject: "PHARMACOLOGY", conceptTag: "Drug Receptor Theory", topicArea: "Pharmacodynamics", passCount: 7, failCount: 1, masteryScore: 88, masteryLevel: "MASTERED" },
    { userId: students[0].id, subject: "PHARMACOGNOSY", conceptTag: "Alkaloids", topicArea: "Secondary Metabolites", passCount: 2, failCount: 6, masteryScore: 25, masteryLevel: "WEAK" },
    // Student 2 (Arjun Patel)
    { userId: students[1].id, subject: "PHARM_CHEM", conceptTag: "SAR", topicArea: "Medicinal Chemistry", passCount: 4, failCount: 6, masteryScore: 40, masteryLevel: "DEVELOPING" },
    { userId: students[1].id, subject: "PHARMACEUTICS", conceptTag: "Volume of Distribution", topicArea: "Pharmacokinetics", passCount: 9, failCount: 1, masteryScore: 90, masteryLevel: "MASTERED" },
    { userId: students[1].id, subject: "PHARMACOLOGY", conceptTag: "ED50 LD50 TI", topicArea: "Pharmacodynamics", passCount: 6, failCount: 2, masteryScore: 75, masteryLevel: "STRONG" },
    { userId: students[1].id, subject: "PHARMACOGNOSY", conceptTag: "Glycosides", topicArea: "Secondary Metabolites", passCount: 3, failCount: 7, masteryScore: 30, masteryLevel: "WEAK" },
    // Student 3 (Anjali Singh)
    { userId: students[2].id, subject: "PHARM_CHEM", conceptTag: "Analytical Techniques (UV, IR, NMR, HPLC)", topicArea: "Analytical Chemistry", passCount: 7, failCount: 3, masteryScore: 70, masteryLevel: "STRONG" },
    { userId: students[2].id, subject: "PHARMACEUTICS", conceptTag: "Bioavailability", topicArea: "Biopharmaceutics", passCount: 8, failCount: 0, masteryScore: 100, masteryLevel: "MASTERED" },
    { userId: students[2].id, subject: "PHARMACOLOGY", conceptTag: "Cardiovascular Drugs", topicArea: "Clinical Pharmacology", passCount: 2, failCount: 5, masteryScore: 29, masteryLevel: "WEAK" },
    { userId: students[2].id, subject: "PHARMACOGNOSY", conceptTag: "Volatile Oils", topicArea: "Secondary Metabolites", passCount: 5, failCount: 3, masteryScore: 63, masteryLevel: "STRONG" },
  ]

  for (const record of masteryRecords) {
    await prisma.conceptMastery.upsert({
      where: { userId_conceptTag: { userId: record.userId, conceptTag: record.conceptTag } },
      update: {},
      create: record,
    })
  }
  console.log("✅ ConceptMastery records created")

  // 10. Lesson records for Student 1
  await prisma.lesson.createMany({
    data: [
      {
        userId: students[0].id,
        subject: "PHARM_CHEM",
        conceptTag: "Stereochemistry",
        topicArea: "Organic Chemistry",
        title: "Mastering Stereochemistry: Why Your Enantiomer Choices Keep Tripping You Up",
        whyYouFailed: "You confused enantiomers with diastereomers when evaluating stereoisomers with multiple chiral centers. The key error was applying mirror-image logic to a molecule with 2 stereocenters — you need to check each center independently using R/S designation. Remember that diastereomers have different physical properties unlike enantiomers.",
        coreConcept: "Stereochemistry is the study of the three-dimensional arrangement of atoms in molecules. A chiral center (stereocenter) is a carbon bonded to 4 different groups. For a molecule with n stereocenters, the maximum number of stereoisomers is 2^n. Enantiomers are non-superimposable mirror images — they have identical properties except optical rotation direction. Diastereomers are stereoisomers that are NOT mirror images — they have different physical and often different pharmacological properties. The R/S designation system (Cahn-Ingold-Prelog rules) assigns priority 1-4 to substituents by atomic number, then determines if clockwise (R) or counterclockwise (S) when viewed with lowest priority group pointing away. In drug pharmacology, stereoselectivity is critical — thalidomide's S-enantiomer causes teratogenicity while R is the active sedative. The eudismic ratio quantifies how much more potent one enantiomer (eutomer) is compared to its mirror image (distomer).",
        keyPoints: JSON.stringify(["Chiral center = carbon with 4 different substituents", "2^n maximum stereoisomers for n chiral centers", "Enantiomers: mirror images, same properties except optical rotation", "Diastereomers: not mirror images, different physical properties", "Eudismic ratio = potency of eutomer / potency of distomer"]),
        memoryAid: "Remember: ENANTIOMERS are EQUAL in properties (except rotation) — they're ENANTIO-OPPOSITES in space. DIASTERE-omers are DIFFERENT in properties — they're DIVERSE stereoisomers. The prefix tells you: enant(io) = opposite in mirror, di(a)stere = different in space.",
        practiceQ: JSON.stringify({ question: "Thalidomide is a notorious example of stereochemistry in drugs because:", optionA: "Both enantiomers are equally teratogenic", optionB: "The S-enantiomer is teratogenic but R is sedative", optionC: "Racemization does not occur in vivo", optionD: "Thalidomide has 3 chiral centers", correct: "B", explanation: "Thalidomide's R-enantiomer has sedative activity while S-enantiomer causes limb malformation (phocomelia). However, in vivo racemization converts R→S, making separation ineffective for eliminating teratogenicity — a key lesson in drug stereochemistry." }),
        commonMistakes: "1) Confusing enantiomers with diastereomers in multi-stereocenter questions — always count stereocenters first. 2) Forgetting that enantiomers have identical NMR spectra (non-chiral NMR) but different optical rotation — GPAT loves this trap. 3) Applying 2^n formula without checking for meso compounds — meso compounds reduce the actual count.",
        examTip: "GPAT frequently asks 'Which statement about enantiomers is INCORRECT?' The trap answer is always that enantiomers always have different pharmacological activity — they DON'T always differ. Some receptors are stereospecific, some are not.",
      },
      {
        userId: students[0].id,
        subject: "PHARMACEUTICS",
        conceptTag: "Bioavailability",
        topicArea: "Biopharmaceutics",
        title: "Bioavailability Calculations: The Dose-Correction Trap in GPAT",
        whyYouFailed: "You calculated bioavailability without applying dose correction. When AUC values from different doses are compared (oral vs IV), you MUST normalize for the dose difference: F = (AUC_oral / AUC_IV) × (Dose_IV / Dose_oral). Forgetting the (Dose_IV/Dose_oral) term is the most common GPAT mistake.",
        coreConcept: "Bioavailability (F) is the rate and extent to which an active drug reaches systemic circulation unchanged. Absolute bioavailability compares oral (or other extravascular) AUC to IV AUC. IV = 100% bioavailable by definition. Formula: F = [AUC_oral × Dose_IV] / [AUC_IV × Dose_oral]. Factors affecting bioavailability: (1) First-pass effect — hepatic and intestinal CYP3A4 metabolism; (2) GI absorption — solubility, permeability, drug stability in GI; (3) Food effects — can increase (griseofulvin) or decrease (tetracyclines) absorption; (4) Drug interactions — enzyme inhibitors increase (grapefruit), enzyme inducers decrease (rifampicin). Relative bioavailability compares two extravascular formulations (e.g., two oral products).",
        keyPoints: JSON.stringify(["F = (AUC_oral/AUC_IV) × (Dose_IV/Dose_oral)", "Always dose-correct when doses differ between routes", "IV administration = 100% bioavailability by definition", "High extraction drugs (E>0.7): F = 1-E; first-pass dominant", "Relative bioavailability compares two non-IV formulations"]),
        memoryAid: "The BIOAVAILABILITY CROSS: Draw a cross/fraction. Numerator: (AUC_oral × Dose_IV). Denominator: (AUC_IV × Dose_oral). What you GOT oral × what IV DOSE was / What IV GAVE × what oral DOSE was. Cross-multiply the numerators and denominators — if doses are equal, they cancel out!",
        practiceQ: JSON.stringify({ question: "Drug X: AUC = 80 after 100mg oral. AUC = 100 after 50mg IV. Bioavailability =?", optionA: "80%", optionB: "40%", optionC: "160%", optionD: "50%", correct: "B", explanation: "F = (80/100) × (50/100) = 0.8 × 0.5 = 0.40 = 40%. Don't forget dose correction — doses differ (100mg oral vs 50mg IV). Without it, you'd wrongly say 80%. The drug gets through only 40% despite what the uncorrected ratio suggests." }),
        commonMistakes: "1) Forgetting dose correction — the #1 calculation error. 2) Confusing relative vs absolute bioavailability in questions. 3) Thinking high AUC always means high bioavailability — if the IV dose is much smaller, the AUC comparison is misleading without normalization.",
        examTip: "In GPAT calculations, ALWAYS check if oral and IV doses are the same. If different, write the full formula before plugging in numbers. Examiners deliberately use different doses to test if you know to correct for dose.",
      },
      {
        userId: students[0].id,
        subject: "PHARMACOGNOSY",
        conceptTag: "Alkaloids",
        topicArea: "Secondary Metabolites",
        title: "Alkaloid Classification: Cracking the Isoquinoline vs Indole Trap",
        whyYouFailed: "You misclassified morphine as an indole alkaloid when it is actually an isoquinoline alkaloid. The confusion likely arose because both classes include important CNS drugs. Remember: isoquinoline = OPIUM drugs (morphine, codeine, papaverine), indole = ERGOT + VINCA drugs (ergotamine, vincristine, reserpine).",
        coreConcept: "Alkaloids are nitrogen-containing basic secondary metabolites with pharmacological activity. Classification by ring system: (1) Isoquinoline alkaloids: benzylisoquinoline/morphinan skeleton — morphine, codeine, papaverine, emetine. Source: Papaver somniferum (opium poppy), Cephaelis ipecacuanha (emetine). (2) Indole alkaloids: indole ring system — ergotamine (Claviceps purpurea), strychnine (Nux vomica), reserpine (Rauwolfia), vincristine/vinblastine (Vinca rosea). (3) Tropane alkaloids: tropane ring — atropine/hyoscine (Datura, Atropa), cocaine (Erythroxylum). (4) Purine alkaloids: xanthine derivatives — caffeine (Coffea), theophylline (Camellia). (5) Imidazole alkaloids: pilocarpine (Pilocarpus jaborandi). Each class has distinct biosynthetic origins and pharmacological targets.",
        keyPoints: JSON.stringify(["Isoquinoline = Opium alkaloids (morphine, codeine, papaverine)", "Indole = Ergot + Vinca + Rauwolfia alkaloids", "Tropane = Atropine, cocaine (anticholinergic, local anesthetic)", "Purine = Caffeine, theophylline (methylxanthines)", "Biosynthesis: mostly from amino acids (tyrosine→isoquinoline, tryptophan→indole)"]),
        memoryAid: "MEMORY AID for alkaloid sources: 'PAP-ER': Papaveron-Alkaloids-Poppy = Enantiomer Ring = Isoquinoline. 'VIN-ERGO-RAU': Vinca-Ergot-Rauwolfia = Indole ring system (all neurological drugs). 'TROP-AT': TROPane = ATropine (your TROPical anticholinergic).",
        practiceQ: JSON.stringify({ question: "Vincristine and vinblastine, used as anticancer drugs, are classified as:", optionA: "Isoquinoline alkaloids", optionB: "Indole alkaloids", optionC: "Steroidal alkaloids", optionD: "Tropane alkaloids", correct: "B", explanation: "Vincristine and vinblastine from Catharanthus roseus (formerly Vinca rosea) are bisindole alkaloids containing two modified indole units linked together (catharanthine + vindoline). They inhibit microtubule polymerization, arresting mitosis in metaphase. Their indole classification is key — GPAT frequently confuses students between vinca alkaloids and other plant-derived anticancer agents." }),
        commonMistakes: "1) Classifying morphine as indole (common misconception due to CNS action); it's isoquinoline. 2) Confusing reserpine (indole, from Rauwolfia) with tropane alkaloids. 3) Forgetting that quinine (antimalarial) is a quinoline alkaloid, not isoquinoline — different ring system.",
        examTip: "GPAT alkaloid questions test plant source + alkaloid class + pharmacological action. Make a table: Plant → Alkaloid → Class → Action. For isoquinolines: think OPIOIDS. For indoles: think CNS (ergotamine=vasospasm, reserpine=antihypertensive, vincristine=anticancer).",
      },
    ],
  })
  console.log("✅ 3 Lesson records created")

  console.log("\n🎉 Seed complete! Login credentials:")
  console.log("Super Admin: admin@neurator.com / Admin@1234")
  console.log("Institute Admin: admin@gpatgurukul.com / Institute@1234")
  console.log("Student (any 1-10): student1@gpatgurukul.com / Student@1234")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
