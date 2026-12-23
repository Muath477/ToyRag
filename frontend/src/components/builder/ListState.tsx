import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import LoadProblem from "./LoadProblem";

type ListStateProps = { query: UseQueryResult<unknown>; empty: ReactNode; isEmpty: boolean; children: ReactNode };

export default function ListState({ query, empty, isEmpty, children }: ListStateProps) {
  if (query.isPending) return <div className="list-loading" role="status"><span className="visually-hidden">جاري التحميل...</span></div>;
  if (query.data === undefined) return <LoadProblem text={query.error?.message || ""} onRetry={() => query.refetch()} />;
  return isEmpty ? empty : children;
}
