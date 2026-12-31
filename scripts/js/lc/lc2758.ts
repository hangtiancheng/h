declare global {
  interface Date {
    nextDay(): string;
  }
}

Date.prototype.nextDay = function (this: Date): string {
  const date = new Date(this.getTime());
  date.setDate(this.getDate() + 1);
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")}`;
};

export {};
