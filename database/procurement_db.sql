CREATE DATABASE  IF NOT EXISTS `procurement_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `procurement_db`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: procurement_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `product`
--

DROP TABLE IF EXISTS `product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product` (
  `product_id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `product_name` varchar(100) NOT NULL,
  `sku` varchar(30) NOT NULL,
  `standard_price` decimal(12,2) NOT NULL,
  `unit` varchar(20) NOT NULL,
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `UKq1mafxn973ldq80m1irp3mpvq` (`sku`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product`
--

LOCK TABLES `product` WRITE;
/*!40000 ALTER TABLE `product` DISABLE KEYS */;
INSERT INTO `product` VALUES (1,_binary '','TMT bar','Steel Rod 12mm','SKU001',65.50,'KG'),(2,_binary '',NULL,'Cement Bag 50kg','SKU002',420.00,'PCS');
/*!40000 ALTER TABLE `product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_order`
--

DROP TABLE IF EXISTS `purchase_order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_order` (
  `purchase_order_id` bigint NOT NULL AUTO_INCREMENT,
  `expected_delivery_date` date NOT NULL,
  `order_date` date NOT NULL,
  `po_number` varchar(30) NOT NULL,
  `status` varchar(20) NOT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `requisition_id` bigint NOT NULL,
  `supplier_id` bigint NOT NULL,
  PRIMARY KEY (`purchase_order_id`),
  UNIQUE KEY `UKlwrq427j2idkadsjddbb16mr9` (`po_number`),
  KEY `FK8o7snq2sdxcct01x2vf3snfb5` (`requisition_id`),
  KEY `FK4traogu3jriq9u7e8rvm86k7i` (`supplier_id`),
  CONSTRAINT `FK4traogu3jriq9u7e8rvm86k7i` FOREIGN KEY (`supplier_id`) REFERENCES `supplier` (`supplier_id`),
  CONSTRAINT `FK8o7snq2sdxcct01x2vf3snfb5` FOREIGN KEY (`requisition_id`) REFERENCES `purchase_requisition` (`requisition_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_order`
--

LOCK TABLES `purchase_order` WRITE;
/*!40000 ALTER TABLE `purchase_order` DISABLE KEYS */;
INSERT INTO `purchase_order` VALUES (1,'2026-12-15','2026-12-05','PO001','CANCELLED',31000.00,1,1),(2,'2026-12-10','2026-12-04','PO002','DELIVERED',39500.00,2,4),(3,'2026-12-15','2026-12-05','PO003','CREATED',45000.00,1,4);
/*!40000 ALTER TABLE `purchase_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_requisition`
--

DROP TABLE IF EXISTS `purchase_requisition`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_requisition` (
  `requisition_id` bigint NOT NULL AUTO_INCREMENT,
  `department` varchar(50) NOT NULL,
  `estimated_price` decimal(12,2) DEFAULT NULL,
  `quantity` int NOT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `request_date` date NOT NULL,
  `request_number` varchar(30) NOT NULL,
  `requested_by` varchar(100) NOT NULL,
  `required_date` date NOT NULL,
  `status` varchar(20) NOT NULL,
  `product_id` bigint NOT NULL,
  PRIMARY KEY (`requisition_id`),
  UNIQUE KEY `UK9xoopo3nd2he3xbeqm4s21hgs` (`request_number`),
  KEY `FK6xrbqiawstp73ths304hp972n` (`product_id`),
  CONSTRAINT `FK6xrbqiawstp73ths304hp972n` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`),
  CONSTRAINT `purchase_requisition_chk_1` CHECK ((`quantity` >= 1))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_requisition`
--

LOCK TABLES `purchase_requisition` WRITE;
/*!40000 ALTER TABLE `purchase_requisition` DISABLE KEYS */;
INSERT INTO `purchase_requisition` VALUES (1,'Construction',32750.00,500,'Urgent','2026-12-03','REQ001','Anita','2026-12-20','SUBMITTED',1),(2,'Building Dept',4000.00,100,NULL,'2026-12-04','REQ002','SHRUSTI','2026-12-08','SUBMITTED',2);
/*!40000 ALTER TABLE `purchase_requisition` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quotation`
--

DROP TABLE IF EXISTS `quotation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quotation` (
  `quotation_id` bigint NOT NULL AUTO_INCREMENT,
  `delivery_days` int DEFAULT NULL,
  `quotation_date` date NOT NULL,
  `quotation_number` varchar(30) NOT NULL,
  `quoted_amount` decimal(12,2) NOT NULL,
  `status` varchar(20) NOT NULL,
  `validity_date` date DEFAULT NULL,
  `requisition_id` bigint NOT NULL,
  `supplier_id` bigint NOT NULL,
  PRIMARY KEY (`quotation_id`),
  UNIQUE KEY `UKe4o4ddj4d7thoc877nucinexi` (`quotation_number`),
  KEY `FKd0612gwc8cqllnofapy0vi8yk` (`requisition_id`),
  KEY `FKar1dy6e0angspildlspwyakwh` (`supplier_id`),
  CONSTRAINT `FKar1dy6e0angspildlspwyakwh` FOREIGN KEY (`supplier_id`) REFERENCES `supplier` (`supplier_id`),
  CONSTRAINT `FKd0612gwc8cqllnofapy0vi8yk` FOREIGN KEY (`requisition_id`) REFERENCES `purchase_requisition` (`requisition_id`),
  CONSTRAINT `quotation_chk_1` CHECK ((`delivery_days` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quotation`
--

LOCK TABLES `quotation` WRITE;
/*!40000 ALTER TABLE `quotation` DISABLE KEYS */;
INSERT INTO `quotation` VALUES (1,7,'2026-12-04','QT001',31000.00,'RECEIVED','2026-12-30',1,1),(2,7,'2026-12-04','QT002',42000.00,'RECEIVED','2028-12-01',2,1),(3,10,'2026-12-04','QT003',39500.00,'ACCEPTED',NULL,2,4);
/*!40000 ALTER TABLE `quotation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supplier`
--

DROP TABLE IF EXISTS `supplier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `supplier` (
  `supplier_id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `company_name` varchar(100) NOT NULL,
  `contact_person` varchar(100) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `supplier_code` varchar(20) NOT NULL,
  PRIMARY KEY (`supplier_id`),
  UNIQUE KEY `UKdmfv36elpj0kp8jyx90bgopll` (`supplier_code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supplier`
--

LOCK TABLES `supplier` WRITE;
/*!40000 ALTER TABLE `supplier` DISABLE KEYS */;
INSERT INTO `supplier` VALUES (1,'12 Industrial Area','Mysuru','Acme Steel Pvt Ltd','Ravi Kumar','ravi@acmesteel.com','9876543210','ACTIVE','SUP001'),(4,NULL,'Hubballi','Delta Cement Ltd','Ram K','delta@ltd.com','1122334455','ACTIVE','SUP006');
/*!40000 ALTER TABLE `supplier` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 21:02:39
