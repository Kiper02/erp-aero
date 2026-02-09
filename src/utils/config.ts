class Config {
  public getOrThrow<T = string>(key: string) {
    const value = this.get(key);
    if (!value) {
      throw new Error(`Не удалось получить переменную окружения: ${key}`);
    }

    return value;
  }

  public get(key: string) {
    return process.env[key];
  }
}

const configService = new Config();
export default configService;
