import useSWR from "swr";
import { taskAPI } from "@/lib/api";

const fetcher = (url: string) =>
  taskAPI.getAll(JSON.parse(url)).then(res => res.data);

export const useTasks = () => {
  const key = JSON.stringify({
    page: 1,
    limit: 100, 
  });

  const { data, error, isLoading } = useSWR(key, fetcher);

  return {
    tasks: data?.data?.tasks || [],
    isLoading,
    isError: error,
  };
};
