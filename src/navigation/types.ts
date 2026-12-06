export type RootStackParamList = {
  RunList: undefined;
  RunDetails: { runId: string };
  // Bez runId: nowy bieg. Z runId: edycja istniejącego biegu.
  RunForm: { runId?: string } | undefined;
  RouteList: undefined;
  // Bez routeId: nowa trasa. Z routeId: szczegóły i edycja istniejącej trasy.
  RouteForm: { routeId?: string } | undefined;
};