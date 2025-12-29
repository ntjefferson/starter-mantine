import { useQuery } from "@tanstack/react-query";
import type { UserTableType } from "@/shared/types/db/user";
import { apiClient } from "@/utils/apiClient";
import { useAuthContext } from "@/context/AuthContext";

export type GetAuthResponse = {
  id: UserTableType['id'];
  username: UserTableType['username'];
}

type GetAuthInput = {
  token?: string;
}

export const GetAuth = async ({ token }: GetAuthInput): Promise<GetAuthResponse> => {
  const response = await apiClient.get("/auth", {
    additionalHeaders: {
      Authorization: token,
    },
  });

  return response;
};

export const useGetAuth = () => {
  const { token } = useAuthContext();
  return useQuery<GetAuthResponse, Error>({
    queryKey: ["auth"],
    queryFn: () => GetAuth({ token }),
    enabled: !!token,
    staleTime: 1000 * 5 * 60, // 5 minutes
  });
};
