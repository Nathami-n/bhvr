import { Hono } from "hono";
import { cors } from "hono/cors";
import type { ApiResponse } from "shared/dist";
import { PesaPalService } from "./features/pesapal/services/pesapal-service";

import "dotenv/config";

export const app = new Hono()

	.use(cors())

	.get("/", (c) => {
		return c.text("Hello Hono!");
	})

	.get("/hello", async (c) => {
		const data: ApiResponse = {
			message: "Hello BHVR!",
			success: true,
		};

		return c.json(data, { status: 200 });
	})

	.post("/pay", async (c) => {
		const body = await c.req.json();

		const pesapal = new PesaPalService(
			process.env.PESAPAL_KEY!,
			process.env.PESAPAL_SECRET!
		)

		const orderData = {
			id: crypto.randomUUID(),
			currency: "KES",
			amount: body.amount ?? 1,
			description: "Test Payment",
			callback_url: "https://d70a9c861555.ngrok-free.app/pesapal",
			notification_id: "UNIQUE-NOTIFICATION-ID",
			billing_address: {
				email_address: body.email ?? "test@example.com",
				phone_number: body.phone ?? "254712345678",
				first_name: body.first_name ?? "John",
				last_name: body.last_name ?? "Doe",
			},
		};

		const result = await pesapal.createOrder(orderData);

		console.log("result", result);
		return c.json(result)
	})
	.post("/pesapal", async (c) => {
		console.log("pesapal", "testing")
		const body = await c.req.json();
		const pesapal = new PesaPalService(
			process.env.PESAPAL_KEY!,
			process.env.PESAPAL_SECRET!
		);
		const result = await pesapal.getTransactionStatus(body.orderTrackingId);
		return c.json(result);
	});

export default app;