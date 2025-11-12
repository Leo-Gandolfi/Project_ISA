export const RESUME_UI_SELECT = {
  id: true,
  full_name: true,
  gender: true,
  birth_date: true,
  experiences: {
    select: { title: true, start_date: true, end_date: true },
  },
  educations: {
    select: { program: true, institution: true, start_date: true, end_date: true },
  },
} as const;