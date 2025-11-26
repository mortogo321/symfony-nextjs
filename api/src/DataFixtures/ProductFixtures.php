<?php

namespace App\DataFixtures;

use App\Entity\Product;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

class ProductFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        $products = [
            [
                'name' => 'Laptop Pro',
                'description' => 'High-performance laptop for professionals',
                'price' => '1299.99',
                'stock' => 50,
                'category' => 'Electronics',
            ],
            [
                'name' => 'Wireless Mouse',
                'description' => 'Ergonomic wireless mouse with USB receiver',
                'price' => '29.99',
                'stock' => 200,
                'category' => 'Electronics',
            ],
            [
                'name' => 'Mechanical Keyboard',
                'description' => 'RGB mechanical keyboard with Cherry MX switches',
                'price' => '149.99',
                'stock' => 75,
                'category' => 'Electronics',
            ],
            [
                'name' => 'Standing Desk',
                'description' => 'Electric height-adjustable standing desk',
                'price' => '599.99',
                'stock' => 25,
                'category' => 'Furniture',
            ],
            [
                'name' => 'Office Chair',
                'description' => 'Ergonomic office chair with lumbar support',
                'price' => '349.99',
                'stock' => 40,
                'category' => 'Furniture',
            ],
            [
                'name' => 'Monitor 27"',
                'description' => '4K IPS monitor with HDR support',
                'price' => '449.99',
                'stock' => 60,
                'category' => 'Electronics',
            ],
            [
                'name' => 'USB-C Hub',
                'description' => '10-in-1 USB-C hub with HDMI and SD card reader',
                'price' => '79.99',
                'stock' => 150,
                'category' => 'Accessories',
            ],
            [
                'name' => 'Webcam HD',
                'description' => '1080p webcam with built-in microphone',
                'price' => '89.99',
                'stock' => 100,
                'category' => 'Electronics',
            ],
        ];

        foreach ($products as $data) {
            $product = new Product();
            $product->setName($data['name']);
            $product->setDescription($data['description']);
            $product->setPrice($data['price']);
            $product->setStock($data['stock']);
            $product->setCategory($data['category']);

            $manager->persist($product);
        }

        $manager->flush();
    }
}
