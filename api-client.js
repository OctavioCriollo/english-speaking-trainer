// Experimental client; not loaded by stable dashboard.
export class ISEClient {
  constructor(base, token = "") {
    this.base = new URL(base);
    if (this.base.protocol !== "https:" && !(this.base.protocol === "http:" && ["localhost","127.0.0.1"].includes(this.base.hostname))) throw new Error("HTTPS required");
    this.token = token;
  }
  async request(path, options = {}) {
    const headers = {"Content-Type":"application/json", ...(this.token ? {Authorization:"Bearer "+this.token} : {})};
    const response = await fetch(new URL(path,this.base), {...options,headers,signal:AbortSignal.timeout(15000),redirect:"error"});
    if (!response.ok) throw new Error("ISE HTTP "+response.status);
    return response.json();
  }
  health() { return this.request("/health"); }
  createSession(data) { return this.request("/v1/sessions",{method:"POST",body:JSON.stringify(data)}); }
}
