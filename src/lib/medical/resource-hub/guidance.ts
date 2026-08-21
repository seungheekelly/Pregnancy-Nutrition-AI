/** Hydration guidance for reminders, Learn, and chat. */

export const HYDRATION_GUIDANCE = {
  summary:
    'Drink fluids throughout the day, not only when thirsty. ACOG advises about 8–12 cups of water daily in pregnancy.',
  acogCups: '8–12 cups/day',
  iomBeveragesLiters: '~2.3 L beverages/day (~10 cups), ~3.0 L total water including food',
  tips: [
    'Small, frequent sips often work better than large gulps — especially with nausea.',
    'Dehydration can worsen nausea; sip even if appetite is low.',
    'Water-rich foods (fruit, vegetables) also contribute to fluid intake.',
    'Needs may feel higher later in pregnancy as blood volume and amniotic fluid rise.',
  ],
  citationIds: ['hydration_acog', 'hydration_pmc', 'amniotic_fluid', 'blood_volume'],
} as const;

/** Nausea / morning sickness guidance. */
export const NAUSEA_GUIDANCE = {
  summary:
    'Nausea and vomiting of pregnancy is common, often starts before 9 weeks, and usually does not harm the baby — but it can disrupt daily life.',
  lifestyleTips: [
    'Eat dry toast or crackers before getting out of bed.',
    'Try five or six mini meals so your stomach is never empty.',
    'Bland, low-fat foods (BRATT: bananas, rice, applesauce, toast, tea) may sit better.',
    'Add protein to meals when you can (yogurt, nuts, nut butters).',
    'Ginger (tea, candies, real ginger ale) may settle the stomach.',
    'Sip fluids throughout the day; not drinking can worsen nausea.',
  ],
  medicalNote:
    'If lifestyle steps are not enough, ACOG notes vitamin B6 alone or with doxylamine as common first-line medication — only with your provider’s advice. Seek care for dehydration signs or inability to keep liquids down.',
  citationIds: ['nausea_nhs', 'ginger_nausea', 'b6_doxylamine', 'acog_nausea_detail', 'hydration_acog'],
} as const;

/** General healthy-diet framing (NHS / ACOG; Lamaze/Hopkins used only as internal structure). */
export const DIET_GUIDANCE = {
  summary:
    'You do not need to “eat for two.” Aim for a varied, nutrient-rich diet plus a prenatal vitamin. Focus on what you can tolerate on harder days.',
  prioritize: [
    'Fruit and vegetables (at least 5 portions/day — NHS)',
    'Whole grains for energy and fiber',
    'Protein foods daily (meat, fish, eggs, beans, nuts, dairy)',
    'Pasteurized dairy or fortified alternatives for calcium',
    'Iron-rich foods paired with vitamin C',
    'Lower-mercury fish 2–3 times per week when tolerated',
  ],
  prenatalVitaminNote:
    'Most experts recommend a daily prenatal vitamin. Check labels for folic acid (not only other folate forms). Choline and DHA are often low or missing — discuss with your provider.',
  citationIds: [
    'nutrition_overview_acog',
    'nutrition_overview_nhs',
    'nhs_healthy_diet',
    'folate_cdc',
    'dha_fda',
  ],
} as const;
