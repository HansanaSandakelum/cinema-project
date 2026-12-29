import { useMutation } from '@tanstack/react-query';
import { sendMessage } from './visitApi';

export const useSendMessage = () => useMutation({ mutationFn: sendMessage });
