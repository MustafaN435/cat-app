# Cat Gallery App

A modern React Native mobile application built with Expo and TypeScript that allows users to upload, favourite, and vote on cat images using The Cat API.

## Features

- Upload cat images from device gallery
- View uploaded cat images
- Favourite / unfavourite cats
- Vote cats up or down
- Dynamic score calculation based on votes
- Responsive and modern UI
- Error handling and loading states

## Tech Stack

- React Native
- Expo
- TypeScript
- Axios
- React Navigation
- React Native Safe Area Context
- Expo Image Picker

## API

This project integrates with:

https://thecatapi.com

API Documentation:

https://developers.thecatapi.com

## Installation

### 1. Clone repository

```bash
git clone <repository-url>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start Expo server

```bash
npx expo start
```

## API Key Setup

Inside:

```txt
src/api/client.ts
```

add your API key:

```ts
headers: {
  "x-api-key": "API",
}
```

## Screens

### Home Screen

- Displays uploaded cat images
- Allows favouriting and voting
- Shows live score calculation

### Upload Screen

- Select image from gallery
- Upload image to The Cat API
- Redirect back to Home after successful upload

## Voting Logic

Score is calculated using:

```txt
upvotes - downvotes
```

## Improvements I Would Add With More Time

- Persistent caching
- Gesture-based swipe interactions
- Skeleton loaders
- Image optimization
- Unit testing
- Dark mode
- Better animations
- User authentication

## Author

Mustafa Noor
