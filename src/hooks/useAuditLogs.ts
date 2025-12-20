import useSWR from 'swr';
import { auditAPI } from '@/lib/api';

const fetcher = (url: string, params: any) =>
  auditAPI.getLogs(params).then(res => res.data);

export const useAuditLogs = (
selectedTaskId: string | undefined, page: number, p0: number, params?: {
  taskId?: string;
  page?: number;
  limit?: number;
}) => {
  const { data, error, isLoading } = useSWR(
    ['/audit/logs', params],
    ([_, params]) => fetcher(_, params),
    { keepPreviousData: true }
  );

  return {
    logs: data?.data?.logs || [],
    pagination: data?.data?.pagination,
    isLoading,
    isError: error,
  };
};
