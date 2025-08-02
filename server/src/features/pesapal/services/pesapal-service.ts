import axios from "axios";

export class PesaPalService {
    private key: string;
    private secret: string;

    private baseUrl: string;

    constructor(key: string, secret: string, sandbox: boolean = true) {
        this.key = key;
        this.secret = secret;
        this.baseUrl = sandbox
            ? "https://cybqa.pesapal.com/pesapalv3"
            : "https://pay.pesapal.com/v3";
    }

    async getToken(): Promise<string> {
        const response = await axios.post(
            `${this.baseUrl}/api/Auth/RequestToken`,
            {
                consumer_key: this.key,
                consumer_secret: this.secret,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );

        const res = response.data;

        return res.token;


    }

}