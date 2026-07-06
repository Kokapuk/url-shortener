export const getErrorMessage = (error: any): string => {
  if (typeof error.data?.message === 'object') {
    return (error.data.message as string[]).join(' ');
  } else if (typeof error.data?.message === 'string') {
    return error.data.message;
  } else {
    return error.message;
  }
};
