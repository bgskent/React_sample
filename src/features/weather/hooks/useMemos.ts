import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMemos, postMemo } from '../api/memos';

export const useMemos = (prefCode: string) => {
  return useQuery({
    queryKey: ['memos', prefCode],
    queryFn: () => getMemos(prefCode),
    enabled: !!prefCode,
  });
};

export const useCreateMemo = (prefCode: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postMemo,
    onSuccess: () => {
      // 投稿成功時に該当都道府県のキャッシュを無効化し、一覧を自動再取得
      queryClient.invalidateQueries({ queryKey: ['memos', prefCode] });
    },
  });
};

