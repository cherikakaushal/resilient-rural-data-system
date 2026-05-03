# Resilient Rural Data System

## Overview

Most digital systems are designed assuming:

* stable internet connectivity
* complete and clean data
* reliable synchronization

In many real-world environments — especially rural regions — these assumptions do not hold.

This project explores how a system behaves when those assumptions break.

---

## Problem

In regions like Punjab, Haryana, and other parts of rural India:

* connectivity is intermittent or unavailable
* data entry is often incomplete
* devices are shared and inconsistent
* synchronization can fail or be delayed

Most applications are not designed for these conditions.

---

## Core Idea

This is a **local-first data system** that:

* works offline
* stores data locally
* simulates syncing to a server
* handles failure scenarios

The goal is not to build a full product, but to study:

> **how systems behave under imperfect conditions**

---

## Features

### Data Entry

* Crop records (name, yield, location, date)
* Allows incomplete inputs

### Local Storage

* Data stored locally (browser-based)
* Works without internet

### Sync Simulation

* Simulated server sync
* Configurable:

  * delay
  * random failure
  * partial sync

### Status Tracking

Each record has:

* pending
* syncing
* synced
* failed

### Failure Simulation

* Offline mode
* network delay
* partial sync
* random failure

---

## System Design

The system consists of:

* **Data Layer** → user inputs
* **Storage Layer** → local persistence
* **Sync Engine** → simulated server communication
* **Simulation Layer** → failure scenarios

---

## Why This Project

Most student projects focus on building features.

This project focuses on:

* system reliability
* failure handling
* real-world constraints

It shifts focus from:

> "Does it work?"

to

> **"What happens when it doesn’t?"**

---

## Future Work

* Input logging (fertilizer, water)
* Weather data integration
* Advisory systems
* Conflict resolution strategies (beyond last-write-wins)

---

## Tech Stack

* Next.js
* React
* JavaScript
* Local storage (initial implementation)

---

## Author

Cherika Kaushal
