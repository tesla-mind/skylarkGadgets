#SKYLARK PLACE GADGETS

Skylark’s Place Gadgets is a responsive, single-page storefront for browsing catalog data, searching and filtering products, adding items to a shopping bag, and placing orders through a prefilled WhatsApp message. The storefront also features light and dark themes, an animated welcome splash, delivery information, and store contact links. Built with React, Vite, Tailwind CSS, Zustand, and Axios, product and store content is supplied by the backend API.

## Environment

Set `VITE_API_BASE_URL` to the deployed backend API base URL, including its `/api` path, before building or deploying. The application does not fall back to a test or local API. Copy `.env.example` to `.env.local` and supply the deployment-specific value.

`VITE_SEARCH_MODE` is optional; use `server` to enable backend search. It defaults to `client`.