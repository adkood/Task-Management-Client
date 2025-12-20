import useSWR from "swr";
import api from "@/lib/api";

const fetcher = ([url, params]: [string, any]) =>
  api.get(url, { params }).then(res => res.data);

export const useAuditLogs = (
  taskId?: string,
  page: number = 1,
  limit: number = 10
) => {
  const key: [string, any] = [
    "/audit/logs",
    {
      taskId,
      page,
      limit,
    },
  ];

  const { data, error, isLoading } = useSWR(key, fetcher, {
    keepPreviousData: true,
  });

  return {
    logs: data?.data?.logs || [],
    pagination: data?.data?.pagination,
    isLoading,
    isError: error,
  };
};
