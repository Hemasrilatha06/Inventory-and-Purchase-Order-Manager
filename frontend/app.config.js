export default ({ config }) => {
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL
    || process.env.API_BASE_URL
    || config.extra?.apiBaseUrl;

  return {
    ...config,
    extra: {
      ...config.extra,
      apiBaseUrl,
    },
  };
};
