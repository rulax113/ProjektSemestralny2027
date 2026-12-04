export type RootStackParamList = {
  RunList: undefined;
  RunDetails: { runId: string };
  // Bez runId: nowy bieg. Z runId: edycja istniejącego biegu.
  RunForm: { runId?: string } | undefined;
};