import 'package:app/core/theme.dart';
import 'package:app/screens/camera_center_screen.dart';
import 'package:app/screens/disease_detection_screen.dart';
import 'package:flutter/material.dart';

class DiseaseDetectionHubScreen extends StatelessWidget {
  const DiseaseDetectionHubScreen({super.key, this.initialTab = 0});

  final int initialTab;

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      initialIndex: initialTab.clamp(0, 1),
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Nhận diện bệnh cây'),
          bottom: const TabBar(
            labelColor: AppColors.pine,
            indicatorColor: AppColors.pine,
            tabs: [
              Tab(
                icon: Icon(Icons.photo_camera_outlined),
                text: 'Ảnh chụp lá',
              ),
              Tab(
                icon: Icon(Icons.videocam_outlined),
                text: 'Camera trực tiếp',
              ),
            ],
          ),
        ),
        body: const TabBarView(
          physics: NeverScrollableScrollPhysics(),
          children: [
            DiseaseDetectionScreen(embedded: true),
            CameraCenterScreen(initialTask: 'plant-disease', embedded: true),
          ],
        ),
      ),
    );
  }
}
