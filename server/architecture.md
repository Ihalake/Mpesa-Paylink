**Payment Architecture**

Event Driven,Asynchronous system.


1. Client-side (Frontend - React) 

On the frontend, when a user clicks Pay, the app sends an asynchronous  HTTP request to the backend.
It doesn’t wait for the payment to finish, it just starts the process and keeps track of the state like loading or pending.

2. Backend (Server) 

The backend handles most of the logic.

First, it receives the payment request and checks if everything is valid, like the phone number and amount.

Before interacting with Safaricom, the server needs to authenticate itself. It sends a request using its consumer key and secret to get an access token.

After that, the backend prepares the request in the format required by Safaricom. This includes generating a password by combining the shortcode, passkey, and timestamp, then encoding it.

Then the backend sends the STK Push request to Safaricom on behalf of the user.

Once that request is sent, the backend immediately responds to the frontend saying the request was successful. This only means the process has started not that the payment is complete.

At this point, the system becomes *asynchronous*.

The user gets a prompt on their phone and enters their M-Pesa PIN.

While this is happening, the backend is not waiting it continues handling other requests.

After the user responds, Safaricom sends a callback (a POST request) to the backend.This callback contains important details like:

If payment was successful or failed
receipt number
transaction ID

The backend uses the transaction ID to find the correct payment record.

It then updates the status from something like:

pending  to success
Once the status changes to success or failed, the frontend updates the UI and shows the final result to the user.
